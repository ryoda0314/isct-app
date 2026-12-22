import { Resend } from 'resend';

let _resend;
function getResend() {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM = process.env.EMAIL_FROM || 'ScienceTokyo App <noreply@sciencetokyo.app>';

export async function sendVerificationCode(email, code) {
  // H15: Validate inputs to prevent injection
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid verification code format');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email format');

  const { error } = await getResend().emails.send({
    from: FROM,
    to: email,
    subject: `[ISCT] メール確認コード: ${code}`,
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px">
        <h2 style="font-size:18px;color:#1a1a2e;margin:0 0 8px">ISCT メールアドレス確認</h2>
        <p style="font-size:14px;color:#555;margin:0 0 24px;line-height:1.6">以下の確認コードを入力してメールアドレスの連携を完了してください。</p>
        <div style="background:#f0f4ff;border-radius:12px;padding:20px;text-align:center;margin:0 0 24px">
          <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#1a1a2e">${code}</span>
        </div>
        <p style="font-size:12px;color:#999;margin:0;line-height:1.5">このコードは10分間有効です。<br>心当たりがない場合はこのメールを無視してください。</p>
      </div>
    `,
  });

  if (error) throw new Error(error.message);
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** 外部 AI エージェントに読み取りを許可するコード（/api/agent/v1/auth/request）。名前はエージェントの自称 */
export async function sendAgentCode(email, code, clientName) {
  if (!/^\d{8}$/.test(code)) throw new Error('Invalid agent code format');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email format');

  const { error } = await getResend().emails.send({
    from: FROM,
    to: email,
    subject: '[ScienceTokyo App] AIエージェント連携の確認コード',
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px">
        <h2 style="font-size:18px;color:#1a1a2e;margin:0 0 8px">AIエージェントとの連携</h2>
        <p style="font-size:14px;color:#555;margin:0 0 16px;line-height:1.6">「${escapeHtml(clientName)}」と名乗る外部のAIエージェントが、あなたの<strong>履修科目・授業予定・課題・試験</strong>の読み取りを求めています。許可する場合だけ、次のコードをそのエージェントに伝えてください。</p>
        <div style="background:#f0f4ff;border-radius:12px;padding:20px;text-align:center;margin:0 0 16px">
          <span style="font-size:30px;font-weight:700;letter-spacing:6px;color:#1a1a2e">${code}</span>
        </div>
        <p style="font-size:12px;color:#777;margin:0;line-height:1.6">コードは10分間有効です。連携は90日で切れ、アプリの「プロフィールを編集 → 接続設定 → AIエージェント連携」からいつでも解除できます。<br><strong>自分で頼んだ覚えがない場合は、誰にもコードを教えず、このメールを無視してください。</strong></p>
      </div>
    `,
  });

  if (error) throw new Error(error.message);
}
