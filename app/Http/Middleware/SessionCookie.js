// Cookie sesi: HttpOnly (tak terbaca JavaScript), SameSite=Lax (anti CSRF dasar), Secure bila COOKIE_SECURE=1 (HTTPS).
exports.set = (res, token, age) => res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${process.env.COOKIE_SECURE ? '; Secure' : ''}`);
