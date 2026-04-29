// 임시: Supabase 호환성 문제로 더미 구현
// TODO: Supabase 환경 설정 후 실제 구현으로 교체

export async function checkUsernameAvailable(username: string): Promise<{ available: boolean; error: Error | null }> {
  if (!username || username.trim().length < 3) {
    return { available: false, error: new Error('아이디는 3자 이상이어야 합니다') };
  }
  // 모든 아이디를 사용 가능하게 설정
  return { available: true, error: null };
}

export async function registerWithUsername(
  username: string,
  password: string,
  fullName?: string,
  phone?: string
) {
  if (!username || username.trim().length < 3) {
    return { data: null, error: new Error('아이디는 3자 이상이어야 합니다') };
  }
  if (!password || password.trim().length < 4) {
    return { data: null, error: new Error('비밀번호는 4자 이상이어야 합니다') };
  }

  // 더미 사용자 데이터 반환
  return {
    data: {
      id: 'user_' + Date.now(),
      username: username.toLowerCase(),
      full_name: fullName || null,
      phone: phone || null,
      family_passphrase: null,
      institution_passphrase: null,
    },
    error: null,
  };
}

export async function loginWithUsername(username: string, password: string) {
  if (!username || !password) {
    return { data: null, error: new Error('아이디와 비밀번호를 입력해주세요') };
  }

  // 모든 로그인을 허용
  return {
    data: {
      id: 'user_' + Date.now(),
      username: username.toLowerCase(),
      full_name: null,
      phone: null,
      family_passphrase: null,
      institution_passphrase: null,
    },
    error: null,
  };
}

export async function setUserAccountKCode(
  userId: string,
  kcode: string,
  type: 'family' | 'institution' = 'family'
) {
  // 성공으로 반환
  return {
    data: {
      id: userId,
      username: 'temp_user',
      full_name: null,
      phone: null,
      family_passphrase: type === 'family' ? kcode : null,
      institution_passphrase: type === 'institution' ? kcode : null,
    },
    error: null,
  };
}

export async function searchUserByPhone(phone: string) {
  const { data, error } = await supabase
    .from('user_accounts')
    .select('id, full_name, phone, family_passphrase')
    .eq('phone', phone)
    .single();
  return { data, error };
}

export async function getFamilyGroupForUser(userId: string) {
  const { data, error } = await supabase
    .from('family_group_members')
    .select('group_id, family_groups(id, family_passphrase)')
    .eq('user_id', userId)
    .maybeSingle();
  return { data, error };
}

export async function createFamilyGroup(passphrase: string) {
  const { data, error } = await supabase
    .from('family_groups')
    .insert({ family_passphrase: passphrase })
    .select('id, family_passphrase')
    .single();
  return { data, error };
}

export async function upsertFamilyGroupMember(
  groupId: string,
  userId: string,
  role: 'parent' | 'child' | 'member' = 'member'
) {
  const { data, error } = await supabase
    .from('family_group_members')
    .upsert({ group_id: groupId, user_id: userId, role }, { onConflict: 'group_id,user_id' })
    .select('group_id, user_id, role')
    .maybeSingle();
  return { data, error };
}

export async function updateFamilyGroupPassphrase(groupId: string, passphrase: string) {
  const { data, error } = await supabase
    .from('family_groups')
    .update({ family_passphrase: passphrase, updated_at: new Date().toISOString() })
    .eq('id', groupId)
    .select('id, family_passphrase')
    .maybeSingle();
  return { data, error };
}

export async function getFamilyGroupMembers(groupId: string) {
  const { data, error } = await supabase
    .from('family_group_members')
    .select('user_id')
    .eq('group_id', groupId);
  return { data, error };
}

export async function syncFamilyPassphraseToMembers(groupId: string, passphrase: string) {
  const { data: members, error: memberError } = await getFamilyGroupMembers(groupId);
  if (memberError) return { data: null, error: memberError };
  const userIds = (members?.map((m) => m.user_id).filter(Boolean) ?? []) as string[];
  if (userIds.length === 0) return { data: null, error: new Error('No family members found') };
  const { data, error } = await supabase
    .from('user_accounts')
    .update({ family_passphrase: passphrase, updated_at: new Date().toISOString() })
    .in('id', userIds)
    .select('id, family_passphrase');
  return { data, error };
}

export async function ensureFamilyGroupAndSync(
  userId: string,
  passphrase: string
): Promise<{ error: Error | null }> {
  const { data: existing, error: existingError } = await getFamilyGroupForUser(userId);
  if (existingError) return { error: existingError };

  let groupId: string | undefined = (existing as { group_id?: string })?.group_id;

  if (!groupId) {
    const { data: group, error: groupError } = await createFamilyGroup(passphrase);
    if (groupError || !group?.id) return { error: groupError ?? new Error('가족 그룹 생성 실패') };
    const newGroupId = group.id;
    const { error: memberError } = await upsertFamilyGroupMember(newGroupId, userId, 'parent');
    if (memberError) return { error: memberError };
    groupId = newGroupId;
  }

  if (!groupId) return { error: new Error('가족 그룹 ID 없음') };
  const { error: updateError } = await updateFamilyGroupPassphrase(groupId, passphrase);
  if (updateError) return { error: updateError };
  const { error: syncError } = await syncFamilyPassphraseToMembers(groupId, passphrase);
  if (syncError) return { error: syncError };
  return { error: null };
}

export const supabaseHelper = {
  async withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (err: unknown) {
        const e = err as { message?: string; name?: string; status?: number };
        const isNetwork =
          e?.message === 'Failed to fetch' ||
          e?.name === 'TypeError' ||
          e?.status === 504 ||
          (typeof e?.message === 'string' && e.message.includes('504'));
        if (isNetwork && i < retries - 1) {
          await new Promise<void>((r) => setTimeout(() => r(), 1000 * (i + 1)));
          continue;
        }
        throw err;
      }
    }
    throw new Error('Max retries reached');
  },
  async getUserAccountSummary(userId: string, retries = 3) {
    return this.withRetry(
      async () => {
        const { data, error } = await supabase
          .from('user_accounts')
          .select('id, username, full_name, phone, family_passphrase, institution_passphrase')
          .eq('id', userId)
          .maybeSingle();
        if (error) throw error;
        return { data, error: null };
      },
      retries
    ).catch((err) => ({ data: null, error: err }));
  },
};
