// K-Code 앱에서 사용할 네이티브 기능의 설계 초안입니다.
// 실제 구현은 안드로이드에서 필요한 라이브러리 확정 후 모듈별로 분리합니다.

export type IncomingCallInfo = {
  phoneNumber: string;
  displayName?: string;
};

export type ProtectionStatus = 'idle' | 'checking' | 'blocked' | 'allowed';

export interface KCodeNativeApi {
  /**
   * OS 수준에서 수신 전화를 구독합니다.
   * - 예: 안드로이드 통화 브로드캐스트, CallKit/PushKit 등
   */
  subscribeIncomingCalls(
    listener: (call: IncomingCallInfo) => void,
  ): () => void;

  /**
   * 보이스피싱 의심 여부와 K-Code 매칭 결과를 네이티브 UI에 표시합니다.
   */
  showProtectionOverlay(options: {
    phoneNumber: string;
    kcodeMatched?: boolean;
    familyOrInstitution?: 'family' | 'institution';
  }): Promise<void>;

  /**
   * 현재 보호 모드의 상태를 질의합니다.
   */
  getProtectionStatus(): Promise<ProtectionStatus>;

  /**
   * 보호 모드를 온/오프로 전환합니다.
   */
  setProtectionEnabled(enabled: boolean): Promise<void>;
}

// 기본적으로는 아직 구현되지 않은 더미 API를 반환합니다.
export const createUnimplementedKCodeNativeApi = (): KCodeNativeApi => ({
  subscribeIncomingCalls: () => {
    console.warn('subscribeIncomingCalls is not implemented yet');
    return () => {};
  },
  async showProtectionOverlay() {
    console.warn('showProtectionOverlay is not implemented yet');
  },
  async getProtectionStatus() {
    console.warn('getProtectionStatus is not implemented yet');
    return 'idle';
  },
  async setProtectionEnabled() {
    console.warn('setProtectionEnabled is not implemented yet');
  },
});

