import { http, HttpResponse } from 'msw';
import { env } from '../../core/config/env';

/**
 * MSW request handlers for the (future) auth API. Ready for when `AuthApi`
 * switches from its in-memory mock to a real `fetch` client — no test changes
 * needed, just point the handlers at the real routes.
 */
const base = env.API_URL;

type SendBody = { phone: string };
type VerifyBody = { phone: string; otp: string };

export const authHandlers = [
  http.post(`${base}/auth/otp/send`, async ({ request }) => {
    const { phone } = (await request.json()) as SendBody;
    if (!/^\d{10}$/.test(phone)) {
      return HttpResponse.json({ success: false, message: 'Invalid phone number' }, { status: 400 });
    }
    return HttpResponse.json({ success: true });
  }),

  http.post(`${base}/auth/otp/verify`, async ({ request }) => {
    const { otp } = (await request.json()) as VerifyBody;
    if (otp === '123456') {
      return HttpResponse.json({
        success: true,
        data: { token: 'msw_token', isFirstLogin: true },
      });
    }
    return HttpResponse.json({ success: false, message: 'Invalid OTP' }, { status: 401 });
  }),
];

export const handlers = [...authHandlers];
