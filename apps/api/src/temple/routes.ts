// Tuyến vào của sảnh đền. Bốn route danh tính dưới đây đứng ở file này; mọi tuyến
// khác gắn vào cùng một gốc. Không có chúng thì không có ai để mà cộng điểm.
import { Router } from 'express';
import { attemptAllowed, attemptKey, currentSessionUser, setSessionCookie } from '../auth-routes.ts';
import { toAuthUser } from '../accounts.ts';
import { adminRouter } from './admin.ts';
import { gamesRouter } from './games.ts';
import { hallRouter } from './hall.ts';
import { heroRouter, heroInBody } from './heroes.ts';
import { createGuest, ensureTempleProfile, equipPatchAllowed, readProfilePatch, templeProfile, updateTempleProfile } from './identity.ts';
import { lobbyRouter } from './lobby.ts';
import { practiceRouter } from './practice.ts';
import { shopRouter } from './shop.ts';
import { ensureTempleTables } from './schema.ts';
import { socialRouter } from './social.ts';
import { templeState } from './state.ts';
import { issueWsTicket, TICKET_TTL_MS } from './tickets.ts';
import { withUser } from './http.ts';

export const templeRouter = Router();

// Danh tính ở file này; nhịp cầu may, bảng đồng hành, bạn bè, sảnh chờ tìm bạn, trận
// tỷ thí và hai cửa mua đồ nằm trong từng module riêng rồi gắn vào cùng một gốc
// /api/temple, để HUD chỉ phải biết một tiền tố.
templeRouter.use(practiceRouter);
templeRouter.use(hallRouter);
templeRouter.use(socialRouter);
templeRouter.use(lobbyRouter);
templeRouter.use(gamesRouter);
templeRouter.use(shopRouter);
templeRouter.use(heroRouter);
templeRouter.use(adminRouter);

// Vào chùa không cần tài khoản (-- 01): một cú POST đổi lấy phiên khách (cookie như
// mọi phiên thật) và một hồ sơ nhân vật. Người đăng ký sau đó sẽ được nâng cấp chính
// hàng users này (-- 02, ở /api/auth/register), nên điểm may và đồ đã nhận từ hôm
// nay vẫn còn đó.
templeRouter.post('/guest', async (req, res) => {
  const signedIn = await currentSessionUser(req);
  if (signedIn) {
    // Trình duyệt đã có phiên thì dùng lại — mỗi lần tải trang mà mọc thêm một
    // hàng users thì bảng khách sẽ toàn người không bao giờ quay lại.
    // Nhánh này đứng TRƯỚC giới hạn theo IP: /guest được gọi ở đầu mỗi lượt tải
    // trang, nên một phòng máy cùng mở chùa sau một lần deploy là chuyện bình
    // thường, không phải tấn công. Chỉ việc mọc hàng khách mới mới đáng đếm.
    const profile = await ensureTempleProfile(signedIn.id);
    return res.json({ guest: signedIn.isGuest, user: signedIn, profile });
  }
  if (!attemptAllowed(attemptKey('temple_guest', req))) {
    return res.status(429).json({ error: 'too many attempts', code: 'rate_limited' });
  }
  const created = await createGuest();
  setSessionCookie(res, created.token);
  res.status(201).json({ guest: true, user: toAuthUser(created.user), profile: created.profile });
});

// Máy khách gọi khi tải trang: biết mình là ai, hồ sơ ra sao, và có phải khách không.
templeRouter.get('/me', async (req, res) => {
  const user = await currentSessionUser(req);
  if (!user) return res.status(401).json({ error: 'not signed in', code: 'unauthenticated' });
  const profile = (await templeProfile(user.id)) ?? (await ensureTempleProfile(user.id));
  res.json({ guest: user.isGuest, user, profile });
});

// Nạp HUD: một request trả toàn bộ những gì một người nhìn thấy khi vào chùa — ví,
// bậc, chuỗi ngày, túi đồ và số liệu hôm nay. Tách khỏi /me vì /me trả hồ sơ danh
// tính (uuid, email) mà HUD không cần tới.
templeRouter.get('/state', withUser(async (req, res, user) => {
  await ensureTempleTables();
  const profile = await ensureTempleProfile(user.id);
  // `admin` là cờ hiển thị, không phải quyền: hai tuyến /api/temple/admin/* vẫn tự
  // chặn 403 ở server (http.ts:withAdmin). HUD dùng nó để vẽ hay ẩn khối Hồ sơ.
  res.json({ state: await templeState(user.id, { journal: true }), guest: user.isGuest, admin: user.role === 'admin', player_id: profile.playerId });
}));

// Xin vé (-- 03) trước khi nối WebSocket. Cookie phiên đi theo request HTTP này (cùng
// host với trang, qua proxy /api của Next), còn bản thân đường WS thì không — nên vé
// là cách duy nhất máy chủ phòng biết người đang nối vào là ai, và là cách nó không
// phải tin hồ sơ do máy khách tự khai.
templeRouter.post('/ws-ticket', async (req, res) => {
  const user = await currentSessionUser(req);
  if (!user) return res.status(401).json({ error: 'not signed in', code: 'unauthenticated' });
  const issued = await issueWsTicket(user.id);
  if (!issued.ok) {
    // 429 ở đây là "bạn đang giữ quá nhiều vé chưa dùng", không phải "IP này gọi
    // nhiều quá" — người thật nối lại sau một lần deploy không nằm trong câu đó.
    if (issued.reason === 'capped') return res.status(429).json({ error: 'too many open tickets', code: 'too_many_tickets' });
    return res.status(503).json({ error: 'temple unavailable', code: 'temple_unavailable' });
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ticket: issued.ticket.token, expires_in_ms: TICKET_TTL_MS, profile: issued.ticket.profile });
});

// Người chơi nặn nhân vật xong thì báo cho máy chủ cái avatar đó; không có tuyến này
// thì sảnh đền chỉ biết mặc định ban đầu. Số liệu điểm (level/Tinh Hoa/điểm may) không
// đổi được ở đây — identity.ts chỉ nhận name/sect/appearance/equipped.
//
// Khách được đổi hình dáng (áo, chuỗi, kiểu tóc, môn phái) vì đó là cách họ thử đền,
// nhưng không được đổi tên: tên là thứ cả chánh điện đọc trên đầu avatar và khắc lên
// bia đá, và hàng users của khách mang một email giả nên không ai chịu trách nhiệm về
// nó. Muốn có tên riêng thì đăng ký — promoteGuest giữ nguyên điểm đang có.
// Riêng nhân vật thì khách hay người đăng ký đều phải qua POST /hero: nó trừ ví.
templeRouter.put('/profile', async (req, res) => {
  const user = await currentSessionUser(req);
  if (!user) return res.status(401).json({ error: 'not signed in', code: 'unauthenticated' });
  // Nhân vật là món phải mở, không phải một key trong avatar: xem heroes.ts.
  if (heroInBody(req.body)) {
    return res.status(400).json({ error: 'a character is changed with POST /hero', code: 'hero_needs_purchase' });
  }
  const patch = readProfilePatch(req.body);
  if (!patch) return res.status(400).json({ error: 'nothing to change', code: 'invalid_profile_patch' });
  if (user.isGuest && patch.name !== undefined) {
    return res.status(403).json({ error: 'a registered account is required to choose a name', code: 'guest_account_required' });
  }
  if (patch.equipped && !(await equipPatchAllowed(user.id, patch.equipped))) {
    return res.status(400).json({ error: 'item is not owned for that slot', code: 'item_not_owned' });
  }
  const profile = await updateTempleProfile(user.id, patch);
  if (!profile) return res.status(404).json({ error: 'no such temple profile', code: 'profile_not_found' });
  res.json({ profile });
});
