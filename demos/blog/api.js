// A stand-in for the Express and MongoDB API: same endpoints, rules and messages as the project's controllers.
{
  const id = (n) => (0x66a1f0c2 + n * 977).toString(16) + '9b3e5d0012ab' + (0x4000 + n).toString(16).padStart(4, '0');
  const now = Date.now(), ago = (days) => new Date(now - days * 864e5).toISOString();
  const users = [{ _id: id(1), username: 'visitor', email: 'visitor@example.com', password: 'browser-demo' }, { _id: id(2), username: 'mia', email: 'mia@example.com', password: 'browser-demo' }, { _id: id(3), username: 'tane', email: 'tane@example.com', password: 'browser-demo' }];
  let count = 10;
  const stamp = (at) => ({ _id: id(count++), createdAt: at, updatedAt: at });
  const by = (name) => { const u = users.find((x) => x.username === name); return { author: u._id, authorUsername: u.username }; };
  const reply = (who, body, days) => ({ ...by(who), body, ...stamp(ago(days)) });
  const comment = (who, body, days, replies = []) => ({ ...by(who), body, replies, ...stamp(ago(days)) });
  const post = (who, title, body, tags, days, comments = []) => ({ title, body, tags, ...by(who), comments, ...stamp(ago(days)), __v: 0 });
  let posts = [
    post('visitor', 'Choosing a database', 'Start with how the data is read. A post and its comments are always shown together, so they can live in one document.', ['mongodb', 'design'], 1, [
      comment('mia', 'Why embed instead of a join?', 0.8, [reply('visitor', 'One read, no joins.', 0.7), reply('tane', 'And deletes stay simple.', 0.6)]), comment('tane', 'What about very long threads?', 0.5)]),
    post('mia', 'Paging without surprises', 'Cap the page size on the server. If a client asks for ten thousand rows, it still gets fifty.', ['api', 'design'], 3, [comment('visitor', 'We cap ours at 50 too.', 2)]),
    post('tane', 'Testing against the real thing', 'An in-memory database runs the real queries, so a broken index or operator shows up in the test and not in production.', ['testing', 'mongodb'], 6, [comment('mia', 'How slow is it?', 5, [reply('tane', 'A second or two to start.', 5)])]),
    post('mia', 'Tags are just strings', 'Lowercase and trim them when they are saved, and every search after that is simple.', ['mongodb'], 9),
  ];
  window.demoIds = { post: posts[0]._id, comment: posts[0].comments[0]._id };
  window.demoUser = users[0]._id;

  const fail = (status, message) => { throw { status, body: { message } }; };
  const who = (auth) => {
    if (!auth || !auth.startsWith('Bearer ')) fail(401, 'Missing or invalid Authorization header');
    return users.find((u) => 'demo-' + u._id === auth.slice(7)) || fail(401, 'Invalid or expired token');
  };
  const find = (key) => { if (!/^[0-9a-f]{24}$/i.test(key)) fail(400, `Invalid id: ${key}`); return posts.find((p) => p._id === key) || fail(404, `Post not found with id: ${key}`); };
  const talk = (p, key) => p.comments.find((c) => c._id === key) || fail(404, `Comment not found with id: ${key}`);
  const tidy = (tags) => (tags == null ? [] : (Array.isArray(tags) ? tags : [tags]).map((t) => String(t).trim().toLowerCase()).filter(Boolean));
  const own = (user, item, message) => { if (item.author !== user._id) fail(403, message); };
  const mark = (user) => ({ author: user._id, authorUsername: user.username });
  const fresh = () => stamp(new Date().toISOString());
  const title = (t) => { if (!String(t).trim()) fail(400, 'Title is required'); if (String(t).trim().length > 200) fail(400, 'Title cannot exceed 200 characters'); return String(t).trim(); };

  const routes = [
    ['POST', '/api/auth/register', ({ body: { username, email, password } }) => {
      if (!username || !email || !password) fail(400, 'username, email, and password are required');
      if (password.length < 6) fail(400, 'Password must be at least 6 characters');
      if (username.trim().length < 3 || username.trim().length > 30) fail(400, 'Username must be between 3 and 30 characters');
      if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Invalid email format');
      if (users.some((u) => u.username === username.trim())) fail(409, 'username is already taken');
      if (users.some((u) => u.email === email.trim().toLowerCase())) fail(409, 'email is already taken');
      const user = { _id: id(count++), username: username.trim(), email: email.trim().toLowerCase(), password }; users.push(user);
      return [201, { token: 'demo-' + user._id, username: user.username }];
    }],
    ['POST', '/api/auth/login', ({ body: { username, password } }) => {
      if (!username || !password) fail(400, 'username and password are required');
      const user = users.find((u) => u.username === username && u.password === password) || fail(401, 'Invalid username or password');
      return [200, { token: 'demo-' + user._id, username: user.username }];
    }],
    ['GET', '/api/posts', ({ query }) => {
      const page = Math.max(parseInt(query.get('page'), 10) || 0, 0), size = Math.min(Math.max(parseInt(query.get('size'), 10) || 10, 1), 50), tag = query.get('tag'), search = query.get('search');
      let hits = [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      if (tag) hits = hits.filter((p) => p.tags.includes(tag.toLowerCase()));
      if (search) { const asked = search.toLowerCase().split(/\W+/).filter(Boolean); hits = hits.filter((p) => { const text = `${p.title} ${p.body}`.toLowerCase().split(/\W+/); return asked.some((w) => text.includes(w)); }); }
      return [200, { content: hits.slice(page * size, (page + 1) * size).map(({ comments, ...rest }) => rest), currentPage: page, pageSize: size, totalElements: hits.length, totalPages: Math.ceil(hits.length / size) }];
    }],
    ['POST', '/api/posts', ({ body, auth }) => {
      const user = who(auth); if (!body.title || !body.body) fail(400, 'title and body are required');
      const made = { title: title(body.title), body: body.body, tags: tidy(body.tags), ...mark(user), comments: [], ...fresh(), __v: 0 }; posts.push(made); return [201, made];
    }],
    ['GET', '/api/posts/trending', ({ query }) => {
      const limit = Math.min(Math.max(parseInt(query.get('limit'), 10) || 5, 1), 20);
      return [200, posts.map((p) => { const commentCount = p.comments.length, replyCount = p.comments.reduce((n, c) => n + c.replies.length, 0); return { _id: p._id, title: p.title, tags: p.tags, authorUsername: p.authorUsername, createdAt: p.createdAt, commentCount, replyCount, engagementScore: commentCount + replyCount }; })
        .sort((a, b) => b.engagementScore - a.engagementScore || b.createdAt.localeCompare(a.createdAt)).slice(0, limit)];
    }],
    ['GET', '/api/posts/:id', ({ at }) => [200, find(at[0])]],
    ['PUT', '/api/posts/:id', ({ at, body, auth }) => {
      const user = who(auth), p = find(at[0]); own(user, p, 'You can only edit your own posts');
      if (body.title !== undefined) p.title = title(body.title); if (body.body !== undefined) p.body = body.body || fail(400, 'Body is required'); if (body.tags !== undefined) p.tags = tidy(body.tags);
      p.updatedAt = new Date().toISOString(); return [200, p];
    }],
    ['DELETE', '/api/posts/:id', ({ at, auth }) => { const user = who(auth), p = find(at[0]); own(user, p, 'You can only delete your own posts'); posts = posts.filter((x) => x !== p); return [204]; }],
    ['POST', '/api/posts/:id/comments', ({ at, body, auth }) => { const user = who(auth); if (!body.body) fail(400, 'body is required'); const p = find(at[0]), made = { ...mark(user), body: body.body.trim(), replies: [], ...fresh() }; p.comments.push(made); return [201, made]; }],
    ['DELETE', '/api/posts/:id/comments/:c', ({ at, auth }) => { const user = who(auth), p = find(at[0]), c = talk(p, at[1]); own(user, c, 'You can only delete your own comments'); p.comments = p.comments.filter((x) => x !== c); return [204]; }],
    ['POST', '/api/posts/:id/comments/:c/replies', ({ at, body, auth }) => { const user = who(auth); if (!body.body) fail(400, 'body is required'); const c = talk(find(at[0]), at[1]), made = { ...mark(user), body: body.body.trim(), ...fresh() }; c.replies.push(made); return [201, made]; }],
  ].map(([verb, path, run]) => [verb, new RegExp('^' + path.replace(/:\w+/g, '([^/]+)') + '/?$'), run]);

  const network = window.fetch.bind(window);
  window.fetch = async (request, options = {}) => {
    const url = new URL(typeof request === 'string' ? request : request.url, location.href);
    if (!url.pathname.startsWith('/api/')) return network(request, options);
    const from = options.method ? options : request, method = (from.method || 'GET').toUpperCase(), headers = new Headers(from.headers);
    await new Promise((r) => setTimeout(r, 120));
    let status = 404, out = { message: 'Not found' };
    try {
      let body = {};
      if (typeof options.body === 'string' && options.body) { try { body = JSON.parse(options.body); } catch { fail(400, 'Request body is not valid JSON'); } }
      for (const [verb, shape, run] of routes) { const m = verb === method && url.pathname.match(shape); if (m) { [status, out] = run({ at: m.slice(1).map(decodeURIComponent), query: url.searchParams, body, auth: headers.get('authorization') }); break; } }
    } catch (e) { if (!e.status) throw e; status = e.status; out = e.body; }
    const answer = new Response(status === 204 ? null : JSON.stringify(out), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    Object.defineProperty(answer, 'url', { value: url.href });
    return answer;
  };
}
