import { buildSeed } from './seed'

const STORAGE_KEY = 'heap-demo-db-v1'

let db = null

function load() {
  if (db) return db
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.questions && saved?.users) db = saved
  } catch {
    // Private mode or corrupt data: fall back to a fresh seed.
  }
  if (!db) db = { ...buildSeed(), nextId: 2000 }
  return db
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Storage full or unavailable; the data still lives in memory.
  }
}

export function resetDemoData() {
  db = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

const ok = (data, status = 200) => ({ status, data })
const fail = (status, message) => ({ status, data: { message } })

const newId = (prefix = '') => `${prefix}${load().nextId++}`
const now = () => new Date().toISOString()
const authorOf = ({ id, username, created }) => ({ id, username, created })
const rescore = (post) => {
  post.score = post.votes.reduce((sum, v) => sum + v.vote, 0)
}

const tagCounts = () => {
  const counts = new Map()
  for (const q of load().questions) {
    for (const tag of q.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts]
    .map(([_id, count]) => ({ _id, count }))
    .sort((a, b) => b.count - a.count || a._id.localeCompare(b._id))
}

const findQuestion = (id) => load().questions.find((q) => q.id === id)

function vote(user, questionId, answerId, value) {
  const question = findQuestion(questionId)
  if (!question) return fail(404, 'Question not found.')
  const post = answerId
    ? question.answers.find((a) => a.id === answerId)
    : question
  if (!post) return fail(404, 'Answer not found.')
  post.votes = post.votes.filter((v) => v.user !== user.id)
  if (value) post.votes.push({ user: user.id, vote: value })
  rescore(post)
  return ok(question)
}

function signIn(user) {
  return ok({
    token: `demo.${user.id}`,
    expiresAt: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
    userInfo: { ...authorOf(user), role: user.role }
  })
}

// Mirrors the routes of the real REST API this front end was written for.
const routes = [
  ['GET', '/question', () => ok(load().questions)],
  [
    'GET',
    '/question/:id',
    ({ id }) => {
      const question = findQuestion(id)
      if (!question) return fail(404, 'Question not found.')
      question.views += 1
      return ok(question)
    }
  ],
  [
    'GET',
    '/questions/:tag',
    ({ tag }) => ok(load().questions.filter((q) => q.tags.includes(tag)))
  ],
  [
    'GET',
    '/question/user/:username',
    ({ username }) =>
      ok(load().questions.filter((q) => q.author.username === username))
  ],
  [
    'POST',
    '/questions',
    (_, body, user) => {
      const question = {
        id: newId(),
        author: authorOf(user),
        title: body.title,
        text: body.text,
        tags: body.tags,
        score: 0,
        votes: [],
        views: 0,
        created: now(),
        comments: [],
        answers: []
      }
      load().questions.push(question)
      return ok(question, 201)
    },
    true
  ],
  [
    'DELETE',
    '/question/:id',
    ({ id }, _, user) => {
      const question = findQuestion(id)
      if (!question) return fail(404, 'Question not found.')
      if (question.author.id !== user.id) return fail(403, 'Not your post.')
      db.questions = db.questions.filter((q) => q.id !== id)
      return ok({ message: 'Your question has been deleted.' })
    },
    true
  ],
  [
    'POST',
    '/answer/:qid',
    ({ qid }, body, user) => {
      const question = findQuestion(qid)
      if (!question) return fail(404, 'Question not found.')
      question.answers.push({
        id: newId('a'),
        author: authorOf(user),
        text: body.text,
        score: 0,
        votes: [],
        created: now(),
        comments: []
      })
      return ok(question, 201)
    },
    true
  ],
  [
    'DELETE',
    '/answer/:qid/:aid',
    ({ qid, aid }, _, user) => {
      const question = findQuestion(qid)
      const answer = question?.answers.find((a) => a.id === aid)
      if (!answer) return fail(404, 'Answer not found.')
      if (answer.author.id !== user.id) return fail(403, 'Not your post.')
      question.answers = question.answers.filter((a) => a.id !== aid)
      return ok(question)
    },
    true
  ],
  ...['/comment/:qid', '/comment/:qid/:aid'].map((pattern) => [
    'POST',
    pattern,
    ({ qid, aid }, body, user) => {
      const question = findQuestion(qid)
      const post = aid ? question?.answers.find((a) => a.id === aid) : question
      if (!post) return fail(404, 'Post not found.')
      post.comments.push({
        id: newId('c'),
        author: authorOf(user),
        body: body.comment,
        created: now()
      })
      return ok(question, 201)
    },
    true
  ]),
  ...['/comment/:qid/:cid', '/comment/:qid/:aid/:cid'].map((pattern) => [
    'DELETE',
    pattern,
    ({ qid, aid, cid }, _, user) => {
      const question = findQuestion(qid)
      const post = aid ? question?.answers.find((a) => a.id === aid) : question
      const comment = post?.comments.find((c) => c.id === cid)
      if (!comment) return fail(404, 'Comment not found.')
      if (comment.author.id !== user.id) return fail(403, 'Not your comment.')
      post.comments = post.comments.filter((c) => c.id !== cid)
      return ok(question)
    },
    true
  ]),
  ...[
    ['upvote', 1],
    ['downvote', -1],
    ['unvote', 0]
  ].flatMap(([action, value]) =>
    ['/votes/' + action + '/:qid', '/votes/' + action + '/:qid/:aid'].map(
      (pattern) => [
        'GET',
        pattern,
        ({ qid, aid }, _, user) => vote(user, qid, aid, value),
        true
      ]
    )
  ),
  ['GET', '/tags', () => ok(tagCounts())],
  ['GET', '/tags/populertags', () => ok(tagCounts().slice(0, 12))],
  [
    'GET',
    '/tags/:tag',
    ({ tag }) => ok(tagCounts().filter((t) => t._id.includes(tag)))
  ],
  ['GET', '/users', () => ok(load().users)],
  [
    'GET',
    '/users/:search',
    ({ search }) =>
      ok(load().users.filter((u) => u.username.includes(search.toLowerCase())))
  ],
  [
    'GET',
    '/user/:username',
    ({ username }) => {
      const user = load().users.find((u) => u.username === username)
      return user ? ok(user) : fail(404, 'User not found.')
    }
  ],
  [
    'POST',
    '/signup',
    (_, { username }) => {
      if (load().users.some((u) => u.username === username)) {
        return fail(403, 'That username is taken.')
      }
      const user = { id: newId('u'), username, role: 'user', created: now() }
      db.users.push(user)
      return signIn(user)
    }
  ],
  [
    'POST',
    '/authenticate',
    (_, { username }) => {
      // Demo mode accepts any password and creates unknown users on the fly.
      let user = load().users.find((u) => u.username === username)
      if (!user) {
        user = { id: newId('u'), username, role: 'user', created: now() }
        db.users.push(user)
      }
      return signIn(user)
    }
  ]
]

function match(pattern, path) {
  const want = pattern.split('/').filter(Boolean)
  const got = path.split('/').filter(Boolean)
  if (want.length !== got.length) return null
  const params = {}
  for (let i = 0; i < want.length; i++) {
    if (want[i].startsWith(':'))
      params[want[i].slice(1)] = decodeURIComponent(got[i])
    else if (want[i] !== got[i]) return null
  }
  return params
}

export function handle({ method, path, body, token }) {
  const state = load()
  const userId = token?.startsWith('demo.') ? token.slice(5) : null
  const user = state.users.find((u) => u.id === userId)

  // Literal routes win over parameterised ones (/tags/populertags vs /tags/:tag).
  const candidates = routes
    .filter(([m]) => m === method)
    .map(([, pattern, fn, needsAuth]) => [
      match(pattern, path),
      pattern,
      fn,
      needsAuth
    ])
    .filter(([params]) => params)
    .sort(([a], [b]) => Object.keys(a).length - Object.keys(b).length)

  if (!candidates.length)
    return fail(404, `No demo route for ${method} ${path}`)
  const [params, , fn, needsAuth] = candidates[0]
  if (needsAuth && !user) return fail(401, 'Log in to do that.')

  const result = fn(params, body ?? {}, user)
  if (
    method !== 'GET' ||
    path.startsWith('/question/') ||
    path.startsWith('/votes/')
  ) {
    save()
  }
  // Callers sort and mutate responses, so never hand out live objects.
  return { ...result, data: structuredClone(result.data) }
}
