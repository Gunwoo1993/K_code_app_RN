import { sha256 } from 'js-sha256';

const SUPABASE_URL = 'https://cxufnczrdymmmmiqlola.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN4dWZuY3pyZHltbW1taXFsb2xhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4MzcxNTMsImV4cCI6MjA4NzQxMzE1M30.u9qA5qEJMT-qsqjDkhDi8xRXuRIzIkS2dxyi9lE1WFc';

type UserAccountRecord = {
  id: string;
  username: string;
  password_hash?: string;
  full_name: string | null;
  phone: string | null;
  family_passphrase: string | null;
  institution_passphrase: string | null;
};

type FamilyGroupRecord = {
  id: string;
  family_passphrase: string;
};

type FamilyGroupMemberRecord = {
  group_id: string;
  user_id: string;
  role: 'parent' | 'child' | 'member';
};

type FamilyGroupLookup = {
  group_id: string;
  family_groups?: FamilyGroupRecord | null;
};

type ApiResult<T> = {
  data: T | null;
  error: Error | null;
};

const DEFAULT_HEADERS = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

function createError(message: string) {
  return new Error(message);
}

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, '').trim();
}

function formatPhone(phone: string) {
  const digits = normalizePhone(phone);
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone.trim();
}

function buildUrl(path: string, params?: Record<string, string>) {
  const url = new URL(`/rest/v1/${path}`, SUPABASE_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }
  return url.toString();
}

async function parseResponse<T>(response: Response): Promise<ApiResult<T>> {
  const text = await response.text();
  const payload = text ? (JSON.parse(text) as T | { message?: string; error?: string }) : null;

  if (!response.ok) {
    const errorPayload = payload as { message?: string; error?: string } | null;
    return {
      data: null,
      error: createError(errorPayload?.message || errorPayload?.error || 'Supabase 요청에 실패했습니다.'),
    };
  }

  return {
    data: payload as T,
    error: null,
  };
}

async function restGet<T>(path: string, params?: Record<string, string>) {
  const response = await fetch(buildUrl(path, params), {
    method: 'GET',
    headers: {
      ...DEFAULT_HEADERS,
      Accept: 'application/json',
    },
  });
  return parseResponse<T>(response);
}

async function restWrite<T>(
  method: 'POST' | 'PATCH',
  path: string,
  body: unknown,
  params?: Record<string, string>,
  extraHeaders?: Record<string, string>
) {
  const response = await fetch(buildUrl(path, params), {
    method,
    headers: {
      ...DEFAULT_HEADERS,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });
  return parseResponse<T>(response);
}

async function getUserByUsername(username: string) {
  const normalized = normalizeUsername(username);
  const { data, error } = await restGet<UserAccountRecord[]>('user_accounts', {
    select: 'id,username,password_hash,full_name,phone,family_passphrase,institution_passphrase',
    username: `eq.${normalized}`,
    limit: '1',
  });

  return {
    data: data?.[0] ?? null,
    error,
  };
}

export async function checkUsernameAvailable(
  username: string
): Promise<{ available: boolean; error: Error | null }> {
  const normalized = normalizeUsername(username);
  if (!normalized || normalized.length < 3) {
    return { available: false, error: createError('아이디는 3자 이상이어야 합니다') };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(normalized)) {
    return { available: false, error: createError('아이디는 영문/숫자/언더바 3~20자입니다') };
  }

  const { data, error } = await getUserByUsername(normalized);
  return { available: !data, error };
}

export async function registerWithUsername(
  username: string,
  password: string,
  fullName?: string,
  phone?: string
) {
  const normalizedUsername = normalizeUsername(username);
  if (!normalizedUsername || normalizedUsername.length < 3) {
    return { data: null, error: createError('아이디는 3자 이상이어야 합니다') };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(normalizedUsername)) {
    return { data: null, error: createError('아이디는 영문/숫자/언더바 3~20자입니다') };
  }
  if (!password || password.trim().length < 4) {
    return { data: null, error: createError('비밀번호는 4자 이상이어야 합니다') };
  }

  const { available, error: availabilityError } = await checkUsernameAvailable(normalizedUsername);
  if (availabilityError) {
    return { data: null, error: availabilityError };
  }
  if (!available) {
    return { data: null, error: createError('이미 사용 중인 아이디입니다.') };
  }

  const normalizedPhone = phone?.trim() ? formatPhone(phone) : null;
  const { data, error } = await restWrite<UserAccountRecord[]>(
    'POST',
    'user_accounts',
    {
      username: normalizedUsername,
      password_hash: sha256(password),
      full_name: fullName?.trim() || null,
      phone: normalizedPhone,
    }
  );

  return {
    data: data?.[0] ?? null,
    error,
  };
}

export async function loginWithUsername(username: string, password: string) {
  if (!username.trim() || !password) {
    return { data: null, error: createError('아이디와 비밀번호를 입력해주세요') };
  }

  const { data, error } = await getUserByUsername(username);
  if (error) {
    return { data: null, error };
  }
  if (!data) {
    return { data: null, error: createError('등록되지 않은 아이디입니다.') };
  }
  if (data.password_hash !== sha256(password)) {
    return { data: null, error: createError('비밀번호가 올바르지 않습니다.') };
  }

  const { password_hash: _passwordHash, ...safeUser } = data;
  return { data: safeUser, error: null };
}

export async function setUserAccountKCode(
  userId: string,
  kcode: string,
  type: 'family' | 'institution' = 'family'
) {
  const field = type === 'family' ? 'family_passphrase' : 'institution_passphrase';
  const { data, error } = await restWrite<UserAccountRecord[]>(
    'PATCH',
    'user_accounts',
    {
      [field]: kcode.trim(),
      updated_at: new Date().toISOString(),
    },
    {
      id: `eq.${userId}`,
      select: 'id,username,full_name,phone,family_passphrase,institution_passphrase',
    }
  );

  return {
    data: data?.[0] ?? null,
    error,
  };
}

export async function searchUserByPhone(phone: string) {
  const digits = normalizePhone(phone);
  if (digits.length < 10) {
    return { data: null, error: createError('전화번호를 다시 확인해주세요.') };
  }

  const candidates = Array.from(new Set([digits, formatPhone(digits), phone.trim()].filter(Boolean)));
  const { data, error } = await restGet<UserAccountRecord[]>('user_accounts', {
    select: 'id,full_name,phone,family_passphrase',
    or: `(${candidates.map((value) => `phone.eq.${value}`).join(',')})`,
    limit: '1',
  });

  return { data: data?.[0] ?? null, error };
}

export async function getFamilyGroupForUser(userId: string) {
  const { data, error } = await restGet<FamilyGroupLookup[]>('family_group_members', {
    select: 'group_id,family_groups(id,family_passphrase)',
    user_id: `eq.${userId}`,
    limit: '1',
  });
  return { data: data?.[0] ?? null, error };
}

export async function createFamilyGroup(passphrase: string) {
  const { data, error } = await restWrite<FamilyGroupRecord[]>(
    'POST',
    'family_groups',
    { family_passphrase: passphrase.trim() },
    { select: 'id,family_passphrase' }
  );
  return { data: data?.[0] ?? null, error };
}

export async function upsertFamilyGroupMember(
  groupId: string,
  userId: string,
  role: 'parent' | 'child' | 'member' = 'member'
) {
  const { data, error } = await restWrite<FamilyGroupMemberRecord[]>(
    'POST',
    'family_group_members',
    [{ group_id: groupId, user_id: userId, role }],
    {
      on_conflict: 'group_id,user_id',
      select: 'group_id,user_id,role',
    },
    {
      Prefer: 'resolution=merge-duplicates,return=representation',
    }
  );
  return { data: data?.[0] ?? null, error };
}

export async function updateFamilyGroupPassphrase(groupId: string, passphrase: string) {
  const { data, error } = await restWrite<FamilyGroupRecord[]>(
    'PATCH',
    'family_groups',
    {
      family_passphrase: passphrase.trim(),
      updated_at: new Date().toISOString(),
    },
    {
      id: `eq.${groupId}`,
      select: 'id,family_passphrase',
    }
  );
  return { data: data?.[0] ?? null, error };
}

export async function getFamilyGroupMembers(groupId: string) {
  return restGet<Array<Pick<FamilyGroupMemberRecord, 'user_id'>>>('family_group_members', {
    select: 'user_id',
    group_id: `eq.${groupId}`,
  });
}

export async function syncFamilyPassphraseToMembers(groupId: string, passphrase: string) {
  const { data: members, error: memberError } = await getFamilyGroupMembers(groupId);
  if (memberError) {
    return { data: null, error: memberError };
  }

  const userIds = (members ?? []).map((member) => member.user_id).filter(Boolean);
  if (userIds.length === 0) {
    return { data: null, error: createError('가족 구성원이 없습니다.') };
  }

  const { data, error } = await restWrite<UserAccountRecord[]>(
    'PATCH',
    'user_accounts',
    {
      family_passphrase: passphrase.trim(),
      updated_at: new Date().toISOString(),
    },
    {
      id: `in.(${userIds.join(',')})`,
      select: 'id,family_passphrase',
    }
  );

  return { data, error };
}

export async function ensureFamilyGroupAndSync(
  userId: string,
  passphrase: string
): Promise<{ error: Error | null }> {
  const trimmed = passphrase.trim();
  if (!trimmed) {
    return { error: createError('가족용 K코드를 입력해주세요.') };
  }

  const { data: existing, error: existingError } = await getFamilyGroupForUser(userId);
  if (existingError) {
    return { error: existingError };
  }

  let groupId = existing?.group_id;

  if (!groupId) {
    const { data: group, error: groupError } = await createFamilyGroup(trimmed);
    if (groupError || !group?.id) {
      return { error: groupError ?? createError('가족 그룹 생성에 실패했습니다.') };
    }

    groupId = group.id;
    const { error: memberError } = await upsertFamilyGroupMember(groupId, userId, 'parent');
    if (memberError) {
      return { error: memberError };
    }
  }

  const { error: updateError } = await updateFamilyGroupPassphrase(groupId, trimmed);
  if (updateError) {
    return { error: updateError };
  }

  const { error: syncError } = await syncFamilyPassphraseToMembers(groupId, trimmed);
  if (syncError) {
    return { error: syncError };
  }

  return { error: null };
}

export async function linkFamilyMemberByPhone(ownerUserId: string, phone: string) {
  const { data: owner, error: ownerError } = await supabaseHelper.getUserAccountSummary(ownerUserId);
  if (ownerError) {
    return { data: null, error: ownerError };
  }
  if (!owner?.family_passphrase) {
    return { data: null, error: createError('먼저 가족용 K코드를 등록해주세요.') };
  }

  const { data: targetUser, error: targetError } = await searchUserByPhone(phone);
  if (targetError) {
    return { data: null, error: targetError };
  }
  if (!targetUser?.id) {
    return { data: null, error: createError('등록할 가족 사용자를 찾지 못했습니다.') };
  }
  if (targetUser.id === ownerUserId) {
    return { data: null, error: createError('본인 번호는 가족으로 등록할 수 없습니다.') };
  }

  const { error: ensureError } = await ensureFamilyGroupAndSync(ownerUserId, owner.family_passphrase);
  if (ensureError) {
    return { data: null, error: ensureError };
  }

  const { data: group, error: groupError } = await getFamilyGroupForUser(ownerUserId);
  if (groupError || !group?.group_id) {
    return { data: null, error: groupError ?? createError('가족 그룹을 확인할 수 없습니다.') };
  }

  const { error: memberError } = await upsertFamilyGroupMember(group.group_id, targetUser.id, 'member');
  if (memberError) {
    return { data: null, error: memberError };
  }

  const { error: syncError } = await syncFamilyPassphraseToMembers(
    group.group_id,
    owner.family_passphrase
  );
  if (syncError) {
    return { data: null, error: syncError };
  }

  return { data: targetUser, error: null };
}

export const supabaseHelper = {
  async withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
    for (let i = 0; i < retries; i += 1) {
      try {
        return await fn();
      } catch (error: unknown) {
        const candidate = error as { message?: string; name?: string };
        const isNetworkError =
          candidate?.message === 'Failed to fetch' ||
          candidate?.name === 'TypeError' ||
          candidate?.message?.includes('Network request failed') ||
          false;

        if (isNetworkError && i < retries - 1) {
          await new Promise<void>((resolve) => {
            setTimeout(resolve, 1000 * (i + 1));
          });
          continue;
        }

        throw error;
      }
    }

    throw createError('Max retries reached');
  },

  async getUserAccountSummary(userId: string, retries = 3) {
    return this.withRetry(async () => {
      const { data, error } = await restGet<UserAccountRecord[]>('user_accounts', {
        select: 'id,username,full_name,phone,family_passphrase,institution_passphrase',
        id: `eq.${userId}`,
        limit: '1',
      });
      if (error) {
        throw error;
      }
      return { data: data?.[0] ?? null, error: null };
    }, retries).catch((error) => ({ data: null, error: error as Error }));
  },
};
