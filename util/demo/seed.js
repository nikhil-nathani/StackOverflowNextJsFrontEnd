// Fictional people and questions for demo mode. Code samples use ~~~ fences
// so they can live inside template literals without escaping backticks.

const HOUR = 3600 * 1000

const md = (strings, ...values) => {
  const text = String.raw(strings, ...values)
  const lines = text.replace(/^\n/, '').replace(/\s+$/, '').split('\n')
  const indent = Math.min(
    ...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length)
  )
  return lines
    .map((l) => l.slice(indent))
    .join('\n')
    .replace(/\\`/g, '`')
}

const USERS = [
  ['u01', 'ana-lucia', 980],
  ['u02', 'wei-chen', 860],
  ['u03', 'mira_okafor', 410],
  ['u04', 'jkowalski', 720],
  ['u05', 'sam_oduya', 300],
  ['u06', 'priya_n', 640],
  ['u07', 'tomas_novak', 900],
  ['u08', 'lena-m', 210],
  ['u09', 'kenji_t', 530],
  ['u10', 'rui_costa', 380],
  ['u11', 'astrid_l', 150],
  ['u12', 'omar_f', 470]
]

// [id, author, hoursAgo, views, score, tags, title, body, answers, comments]
// answers: [author, hoursAfterQuestion, score, body, comments]
// comments: [author, hoursAfterPost, body]
const QUESTIONS = [
  [
    1001,
    'u03',
    3,
    3120,
    42,
    ['react', 'react-hooks', 'nextjs'],
    'Why does useEffect run twice on mount in development?',
    md`
      I'm fetching data in a \`useEffect\` with an empty dependency array, and in development the request fires twice. In production it only fires once.

      ~~~jsx
      useEffect(() => {
        console.log('mounted')
        fetch('/api/orders')
          .then((r) => r.json())
          .then(setOrders)
      }, [])
      ~~~

      The console shows \`mounted\` twice and the Network tab has two requests. I'm on Next.js 16 with React 19. Is this a bug, or am I using the effect wrong? I'd rather not add a \`useRef\` flag just to stop it.
    `,
    [
      [
        'u07',
        0.6,
        58,
        md`
          It's not a bug. In development, \`<StrictMode>\` mounts every component, unmounts it, and mounts it again. That runs each effect's setup, then its cleanup, then setup a second time, so effects that don't clean up after themselves show up early. Production doesn't do this.

          Make the effect safe to run twice rather than trying to stop it. For a fetch, abort the first request in the cleanup:

          ~~~jsx
          useEffect(() => {
            const controller = new AbortController()

            fetch('/api/orders', { signal: controller.signal })
              .then((r) => r.json())
              .then(setOrders)
              .catch((err) => {
                if (err.name !== 'AbortError') throw err
              })

            return () => controller.abort()
          }, [])
          ~~~

          You'll still see two requests in the Network tab, but the first is cancelled and only one result reaches state.

          If you can, move the fetch out of the effect entirely. \`getServerSideProps\`, a Server Component, or a data library like TanStack Query all handle this for you.
        `,
        [
          [
            'u03',
            1.2,
            'The AbortController version fixed my double state update. Thanks.'
          ]
        ]
      ],
      [
        'u09',
        1.5,
        7,
        md`
          Next.js turns on \`reactStrictMode\` by default. Setting \`reactStrictMode: false\` in \`next.config.js\` will confirm that's the cause, but turn it back on afterwards: it's pointing at a missing cleanup that would bite you later with fast refresh or route changes.
        `,
        []
      ]
    ],
    [
      [
        'u05',
        0.2,
        'Are you rendering inside `<React.StrictMode>`? That is almost always it.'
      ],
      [
        'u03',
        0.4,
        'Yes, Next adds it for me. I did not know it remounted on purpose.'
      ]
    ]
  ],
  [
    1002,
    'u06',
    9,
    1840,
    27,
    ['postgresql', 'sql', 'indexing'],
    "Postgres ignores my index for LIKE 'prefix%' queries",
    md`
      I have a \`users\` table with about 4 million rows and a B-tree index on \`email\`:

      ~~~sql
      CREATE INDEX users_email_idx ON users (email);

      EXPLAIN ANALYZE
      SELECT id, email FROM users WHERE email LIKE 'mira%';
      ~~~

      The plan is a sequential scan that takes about 900 ms. An equality lookup (\`email = '...'\`) uses the index fine. The database was created with the \`en_US.UTF-8\` collation. Why won't the planner use the index for a prefix match?
    `,
    [
      [
        'u02',
        1.1,
        35,
        md`
          A plain B-tree index on a text column only supports \`LIKE 'prefix%'\` when the column uses the \`C\` collation. Under \`en_US.UTF-8\` the index order doesn't match byte order, so the planner can't turn the pattern into a range scan.

          Create the index with the pattern operator class instead:

          ~~~sql
          CREATE INDEX CONCURRENTLY users_email_pattern_idx
            ON users (email text_pattern_ops);
          ~~~

          The plan should now show an index scan with a condition like \`(email ~>=~ 'mira') AND (email ~<~ 'mirb')\`.

          Two things to keep in mind:

          - A \`text_pattern_ops\` index doesn't help ordinary \`<\`, \`>\` or \`ORDER BY email\`, so keep the original index if you need those.
          - For \`ILIKE\` or a leading \`%\`, look at the \`pg_trgm\` extension with a GIN index.
        `,
        [
          [
            'u06',
            2,
            'Went from 900 ms to 0.4 ms. I had no idea collation mattered here.'
          ]
        ]
      ]
    ],
    []
  ],
  [
    1003,
    'u04',
    20,
    960,
    15,
    ['javascript', 'fetch'],
    'How do I cancel an in-flight fetch when the user types again?',
    md`
      My search box sends a request on every keystroke. Responses sometimes arrive out of order, so results for \`rea\` overwrite the results for \`react\`.

      ~~~js
      input.addEventListener('input', async (e) => {
        const res = await fetch(
          '/search?q=' + encodeURIComponent(e.target.value)
        )
        renderResults(await res.json())
      })
      ~~~

      How do I make sure only the latest response is rendered?
    `,
    [
      [
        'u07',
        0.8,
        21,
        md`
          Keep one \`AbortController\` per request and abort the previous one before starting the next:

          ~~~js
          let controller

          input.addEventListener('input', async (e) => {
            controller?.abort()
            controller = new AbortController()

            try {
              const res = await fetch(
                '/search?q=' + encodeURIComponent(e.target.value),
                {
                  signal: controller.signal
                }
              )
              renderResults(await res.json())
            } catch (err) {
              if (err.name !== 'AbortError') throw err
            }
          })
          ~~~

          Aborting fixes the ordering. If you also want fewer requests, add a 200 ms debounce on top.
        `,
        []
      ],
      [
        'u10',
        3,
        4,
        md`
          If you want a timeout as well, combine the signals:

          ~~~js
          const signal = AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(5000)
          ])
          ~~~

          The request is cancelled by whichever fires first. \`AbortSignal.any\` is in every current browser and in Node 20+.
        `,
        []
      ]
    ],
    []
  ],
  [
    1004,
    'u08',
    36,
    2210,
    31,
    ['rust', 'borrow-checker'],
    'Cannot borrow self as mutable while iterating over one of its fields',
    md`
      ~~~rust
      struct Inventory {
          items: Vec<Item>,
          log: Vec<String>,
      }

      impl Inventory {
          fn restock(&mut self) {
              for item in self.items.iter() {
                  if item.qty < item.min_qty {
                      self.record(format!("restocking {}", item.name));
                  }
              }
          }

          fn record(&mut self, msg: String) {
              self.log.push(msg);
          }
      }
      ~~~

      ~~~text
      error[E0502]: cannot borrow \`*self\` as mutable because it is also borrowed as immutable
      ~~~

      \`record\` only touches \`log\`, never \`items\`. Why does the compiler think they conflict?
    `,
    [
      [
        'u02',
        2,
        40,
        md`
          The borrow checker doesn't look inside \`record\`. A \`&mut self\` method borrows the _whole_ struct, so it conflicts with the live \`self.items.iter()\` borrow, even though the body only touches \`log\`.

          Borrow the fields separately. Disjoint field borrows are fine because the compiler can see they don't overlap:

          ~~~rust
          fn restock(&mut self) {
              let Inventory { items, log } = self;
              for item in items.iter() {
                  if item.qty < item.min_qty {
                      log.push(format!("restocking {}", item.name));
                  }
              }
          }
          ~~~

          If \`record\` grows more logic, make it a free function that takes \`&mut Vec<String>\`.
        `,
        [['u08', 3, 'Destructuring self is the trick I was missing.']]
      ],
      [
        'u11',
        6,
        6,
        md`
          Or collect first, then record. It costs an allocation, but \`record\` stays a method:

          ~~~rust
          let low: Vec<String> = self
              .items
              .iter()
              .filter(|i| i.qty < i.min_qty)
              .map(|i| format!("restocking {}", i.name))
              .collect();

          for msg in low {
              self.record(msg);
          }
          ~~~
        `,
        []
      ]
    ],
    []
  ],
  [
    1005,
    'u05',
    30,
    1370,
    19,
    ['python', 'asyncio'],
    'asyncio.gather: one task fails, but the others keep running',
    md`
      ~~~python
      async def main():
          results = await asyncio.gather(
              fetch_prices(),
              fetch_stock(),
              fetch_reviews(),  # raises TimeoutError
          )
      ~~~

      When \`fetch_reviews\` raises, the exception comes out of \`gather\`, but the logs show \`fetch_prices\` and \`fetch_stock\` still finishing afterwards. I expected them to be cancelled. This is Python 3.12.
    `,
    [
      [
        'u09',
        1,
        26,
        md`
          That's documented behaviour. With \`return_exceptions=False\` the first exception propagates, but the other awaitables are **not** cancelled and keep running.

          On 3.11+, use a \`TaskGroup\`. When one task fails it cancels the rest and raises an \`ExceptionGroup\`:

          ~~~python
          async def main():
              async with asyncio.TaskGroup() as tg:
                  prices = tg.create_task(fetch_prices())
                  stock = tg.create_task(fetch_stock())
                  reviews = tg.create_task(fetch_reviews())

              return prices.result(), stock.result(), reviews.result()
          ~~~

          Handle it with \`except*\`:

          ~~~python
          try:
              await main()
          except* TimeoutError as eg:
              log.warning("timed out: %s", eg.exceptions)
          ~~~
        `,
        [
          [
            'u05',
            2,
            'TaskGroup is exactly what I wanted. The except* syntax was new to me.'
          ]
        ]
      ]
    ],
    []
  ],
  [
    1006,
    'u10',
    50,
    760,
    12,
    ['go', 'concurrency', 'http'],
    'Goroutine count keeps climbing after HTTP client timeouts',
    md`
      Our service's goroutine count climbs steadily under load. pprof shows thousands of goroutines stuck on the channel send here:

      ~~~go
      func fetchAll(urls []string) []Result {
          ch := make(chan Result)
          for _, u := range urls {
              go func(u string) {
                  resp, err := client.Get(u)
                  ch <- Result{URL: u, Resp: resp, Err: err}
              }(u)
          }

          ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
          defer cancel()

          var out []Result
          for range urls {
              select {
              case r := <-ch:
                  out = append(out, r)
              case <-ctx.Done():
                  return out
              }
          }
          return out
      }
      ~~~
    `,
    [
      [
        'u12',
        4,
        18,
        md`
          When the timeout fires you return early, and nothing reads from \`ch\` again. Every goroutine that finishes after that blocks forever on the send, because the channel is unbuffered.

          You want two fixes:

          1. Buffer the channel so senders never block: \`make(chan Result, len(urls))\`.
          2. Pass the context into the requests, so they stop when you stop waiting.

          ~~~go
          ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
          defer cancel()

          ch := make(chan Result, len(urls))
          for _, u := range urls {
              go func() {
                  req, _ := http.NewRequestWithContext(ctx, http.MethodGet, u, nil)
                  resp, err := client.Do(req)
                  ch <- Result{URL: u, Resp: resp, Err: err}
              }()
          }
          ~~~

          Since Go 1.22 each loop iteration gets its own \`u\`, so the closure no longer needs it as a parameter. Remember to close \`resp.Body\` for the results you do read.
        `,
        []
      ]
    ],
    [
      [
        'u02',
        1,
        'Is anything still reading from `ch` after the timeout returns?'
      ]
    ]
  ],
  [
    1007,
    'u11',
    5,
    140,
    3,
    ['css', 'css-grid'],
    'Make the last row of a CSS grid stretch to fill the remaining space',
    md`
      I have a card grid using \`repeat(auto-fill, minmax(220px, 1fr))\`. When the last row isn't full, its cards stay at the column width and leave a gap on the right.

      ~~~css
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 16px;
      }
      ~~~

      Can the items in the last row grow to fill it, without JavaScript and without knowing how many items there are? Flexbox does this with \`flex-grow\`, but then I lose column alignment in the rows above.
    `,
    [],
    [
      [
        'u04',
        1,
        'I do not think grid can do this on its own; `auto-fit` only collapses empty tracks. Following.'
      ]
    ]
  ],
  [
    1008,
    'u01',
    44,
    1530,
    24,
    ['typescript'],
    "Array.filter doesn't narrow my discriminated union",
    md`
      ~~~ts
      type Event =
        { kind: 'click'; x: number; y: number } | { kind: 'key'; key: string }

      const clicks = events.filter((e) => e.kind === 'click')
      clicks[0].x // Property 'x' does not exist on type 'Event'
      ~~~

      The filter only keeps clicks. How do I get \`clicks\` typed as the click variant without a cast? We're pinned to TypeScript 5.4 for now.
    `,
    [
      [
        'u07',
        2,
        33,
        md`
          On 5.4, \`filter\` only narrows when the callback is a type predicate, so write one:

          ~~~ts
          type Click = Extract<Event, { kind: 'click' }>

          const clicks = events.filter((e): e is Click => e.kind === 'click')
          ~~~

          \`Extract\` saves you from repeating the variant's fields.

          TypeScript 5.5 added inferred type predicates, which covers many simple callbacks once you upgrade, but the explicit predicate works on every version.
        `,
        []
      ]
    ],
    [
      ['u03', 0.5, 'Which TypeScript version are you on?'],
      ['u01', 0.7, '5.4, stuck there for now because of a tooling pin.']
    ]
  ],
  [
    1009,
    'u12',
    74,
    2650,
    36,
    ['docker', 'node.js'],
    'Docker reruns npm ci on every source change',
    md`
      ~~~dockerfile
      FROM node:22-alpine
      WORKDIR /app
      COPY . .
      RUN npm ci
      RUN npm run build
      CMD ["node", "dist/server.js"]
      ~~~

      Every time I edit a source file, \`npm ci\` runs again and takes about 90 seconds. How do I get Docker to cache the dependency install?
    `,
    [
      [
        'u06',
        1,
        44,
        md`
          Docker caches layer by layer, and a layer is rebuilt when anything it depends on changes. \`COPY . .\` copies your source, so any edit invalidates that layer and every layer after it, including \`npm ci\`.

          Copy the manifests first, install, then copy the rest:

          ~~~dockerfile
          FROM node:22-alpine
          WORKDIR /app

          COPY package.json package-lock.json ./
          RUN --mount=type=cache,target=/root/.npm npm ci

          COPY . .
          RUN npm run build
          CMD ["node", "dist/server.js"]
          ~~~

          Add a \`.dockerignore\` with at least \`node_modules\`, \`.git\` and your build output. Otherwise local files end up in the build context and bust the cache anyway.

          The cache mount needs BuildKit, which is the default builder in current Docker.
        `,
        [
          [
            'u12',
            2,
            'Build went from 2 minutes to 11 seconds when only source changes.'
          ],
          [
            'u09',
            5,
            'Worth adding a separate runtime stage with `npm ci --omit=dev` too.'
          ]
        ]
      ]
    ],
    []
  ],
  [
    1010,
    'u04',
    98,
    1120,
    17,
    ['git'],
    'Move a branch to a different base with git rebase --onto',
    md`
      I branched \`feature/billing\` off \`feature/auth\` by mistake. It should have come off \`main\`:

      ~~~text
      A---B                main
           \
            C---D          feature/auth
                 \
                  E---F    feature/billing
      ~~~

      I want \`E\` and \`F\` on top of \`main\`, without \`C\` and \`D\`. A plain \`git rebase main\` brings \`C\` and \`D\` along.
    `,
    [
      [
        'u08',
        3,
        22,
        md`
          \`--onto\` takes three arguments: the new base, the old base, and the branch to move. Git replays the commits that are on the branch but not on the old base:

          ~~~bash
          git rebase --onto main feature/auth feature/billing
          ~~~

          That replays \`E\` and \`F\` onto \`main\`:

          ~~~text
          A---B---E'---F'      feature/billing
          ~~~

          If \`feature/auth\` has been rebased since you branched, pass the hash of \`D\` as the old base instead of the branch name.
        `,
        []
      ]
    ],
    []
  ],
  [
    1011,
    'u03',
    122,
    890,
    9,
    ['nextjs', 'react', 'seo'],
    'getServerSideProps or fetching in useEffect: which is better for SEO?',
    md`
      Our product pages fetch their data in \`useEffect\`, so the server HTML is just a spinner. Search results show the page title but no description or price. We're on the Pages Router.

      Is switching to \`getServerSideProps\` the right fix, or is there something cheaper? Most product data changes about once a day.
    `,
    [
      [
        'u01',
        5,
        14,
        md`
          Crawlers that run JavaScript will eventually see client-fetched content, but it's slower and less reliable than HTML that already contains it. For data that changes daily you don't need \`getServerSideProps\` on every request either.

          Use \`getStaticProps\` with \`revalidate\` (incremental static regeneration):

          ~~~js
          export async function getStaticProps({ params }) {
            const product = await getProduct(params.slug)
            if (!product) return { notFound: true }
            return { props: { product }, revalidate: 3600 }
          }

          export async function getStaticPaths() {
            return { paths: [], fallback: 'blocking' }
          }
          ~~~

          Each page is rendered on its first request, cached, and refreshed at most once an hour. Crawlers get full HTML and users get static-page speed.

          Keep \`useEffect\` for data that is per-user or changes by the second, like stock levels or a cart.
        `,
        []
      ]
    ],
    []
  ],
  [
    1012,
    'u09',
    146,
    1470,
    21,
    ['kubernetes', 'docker'],
    'Pod goes into CrashLoopBackOff only after I add a liveness probe',
    md`
      Without a liveness probe the pod starts and serves traffic. With this probe it restarts every 30 seconds or so and ends up in \`CrashLoopBackOff\`:

      ~~~yaml
      livenessProbe:
        httpGet:
          path: /healthz
          port: 8080
        periodSeconds: 10
        failureThreshold: 3
      ~~~

      The app is a JVM service that takes about 60 seconds to warm up. \`kubectl describe pod\` shows \`Liveness probe failed: connection refused\`.
    `,
    [
      [
        'u12',
        2,
        29,
        md`
          The probe starts checking straight away. Your app needs about 60 s to listen on 8080, but the kubelet gives up after \`failureThreshold × periodSeconds\` = 30 s and restarts the container, so it never finishes starting.

          Add a \`startupProbe\` for the slow start. Liveness and readiness checks are held off until it succeeds:

          ~~~yaml
          startupProbe:
            httpGet:
              path: /healthz
              port: 8080
            periodSeconds: 5
            failureThreshold: 24 # up to 120 s to start
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
            periodSeconds: 10
            failureThreshold: 3
          ~~~

          That's better than a large \`initialDelaySeconds\`, which delays the check even on fast starts.

          Also keep \`/healthz\` free of downstream checks. If the database blips, you don't want every pod restarted at once.
        `,
        []
      ]
    ],
    [
      [
        'u10',
        1,
        'Readiness probe too? Otherwise traffic hits it while it warms up.'
      ],
      ['u09', 1.5, 'Good call, added one.']
    ]
  ],
  [
    1013,
    'u11',
    190,
    4210,
    52,
    ['postgresql', 'sql'],
    'Select the latest row per group in Postgres',
    md`
      I have an \`orders\` table and want each customer's most recent order:

      ~~~sql
      SELECT o.*
      FROM orders o
      WHERE o.created_at = (
        SELECT max(created_at) FROM orders WHERE customer_id = o.customer_id
      );
      ~~~

      It works, but it's slow on 20 million rows and returns duplicates when two orders share a timestamp. What's the idiomatic way to do this?
    `,
    [
      [
        'u06',
        1,
        61,
        md`
          In Postgres, \`DISTINCT ON\` is the shortest version. It keeps the first row for each distinct value, in the order you specify:

          ~~~sql
          SELECT DISTINCT ON (customer_id) *
          FROM orders
          ORDER BY customer_id, created_at DESC, id DESC;
          ~~~

          The \`id DESC\` tiebreaker fixes the duplicates. With an index on \`(customer_id, created_at DESC, id DESC)\` it's fast.

          The portable version uses a window function:

          ~~~sql
          SELECT *
          FROM (
            SELECT o.*,
                   row_number() OVER (PARTITION BY customer_id
                                      ORDER BY created_at DESC, id DESC) AS rn
            FROM orders o
          ) ranked
          WHERE rn = 1;
          ~~~
        `,
        [
          [
            'u11',
            3,
            'DISTINCT ON plus the composite index: 14 s down to 300 ms.'
          ]
        ]
      ],
      [
        'u02',
        8,
        12,
        md`
          If you have few customers with many orders each, a lateral join can beat both, because it does one index lookup per customer:

          ~~~sql
          SELECT o.*
          FROM customers c
          CROSS JOIN LATERAL (
            SELECT * FROM orders
            WHERE customer_id = c.id
            ORDER BY created_at DESC, id DESC
            LIMIT 1
          ) o;
          ~~~
        `,
        []
      ]
    ],
    []
  ],
  [
    1014,
    'u01',
    240,
    2980,
    28,
    ['node.js', 'javascript', 'esm'],
    'ERR_REQUIRE_ESM when requiring an ESM-only package from CommonJS',
    md`
      After upgrading a dependency, our CommonJS service crashes on startup:

      ~~~text
      Error [ERR_REQUIRE_ESM]: require() of ES Module node_modules/nanoid/index.js not supported.
      ~~~

      ~~~js
      const { nanoid } = require('nanoid')
      ~~~

      We're on Node 20.11 and can't convert the whole codebase to ESM right now. What are the options?
    `,
    [
      [
        'u10',
        2,
        34,
        md`
          From least to most work:

          1. **Upgrade Node.** Node 22.12 and 20.19 can \`require()\` ES modules without a flag, as long as they don't use top-level \`await\`. Your line then works unchanged.
          2. **Use dynamic \`import()\`.** It works from CommonJS on any supported version, but it's async:

             ~~~js
             async function makeId() {
               const { nanoid } = await import('nanoid')
               return nanoid()
             }
             ~~~

          3. **Pin the last CommonJS release** of the package (for nanoid that's 3.x). Fine as a stopgap, but you'll miss fixes.
        `,
        [['u01', 6, 'We moved to 22 LTS and it just worked.']]
      ]
    ],
    []
  ],
  [
    1015,
    'u06',
    288,
    680,
    11,
    ['redis'],
    'Can I set a TTL on individual hash fields in Redis?',
    md`
      I store per-user session flags in a hash, \`session:{id}\`, with one field per flag. Some flags should expire after 10 minutes while the rest of the hash stays. \`EXPIRE\` only applies to the whole key.

      Is there a way to do this without splitting every flag into its own key?
    `,
    [
      [
        'u12',
        4,
        15,
        md`
          Yes, since Redis 7.4. \`HEXPIRE\` sets a TTL on one or more fields:

          ~~~bash
          HSET session:42 otp_pending 1 theme dark
          HEXPIRE session:42 600 FIELDS 1 otp_pending
          HTTL session:42 FIELDS 1 otp_pending
          # 1) (integer) 600
          ~~~

          When a field expires it's removed from the hash and the other fields stay. \`HPERSIST\` removes a field's TTL.

          On older versions the usual workaround is one key per expiring flag, or an expiry timestamp stored in the field and checked on read.
        `,
        []
      ]
    ],
    []
  ],
  [
    1016,
    'u08',
    14,
    210,
    5,
    ['python', 'pandas'],
    'pandas groupby().apply() is much slower than I expected',
    md`
      ~~~python
      def summarize(g):
          return pd.Series({
              "total": g["amount"].sum(),
              "orders": len(g),
              "last": g["created"].max(),
          })

      df.groupby("customer_id").apply(summarize)
      ~~~

      With 3 million rows and about 200,000 customers this takes over two minutes. The same thing in SQL runs in a couple of seconds. Is \`apply\` the wrong tool here?
    `,
    [],
    [
      [
        'u05',
        2,
        'Have you tried `.agg()` with named aggregations? `apply` calls Python once per group.'
      ]
    ]
  ],
  [
    1017,
    'u07',
    1,
    38,
    1,
    ['tailwindcss', 'css', 'nextjs'],
    'Tailwind v4: @apply fails inside CSS modules',
    md`
      After upgrading to Tailwind v4, \`@apply\` inside my CSS modules fails with \`Cannot apply unknown utility class: bg-surface\`. The same classes work in JSX. My global stylesheet has \`@import "tailwindcss"\` and defines the colours in \`@theme\`.

      ~~~css
      /* card.module.css */
      .card {
        @apply bg-surface rounded-lg p-6;
      }
      ~~~

      Do CSS modules need extra setup in v4?
    `,
    [],
    []
  ]
]

const votesFor = (score, key) => {
  const downs = key % 3
  const ups = Math.max(score, 0) + downs
  const votes = []
  for (let i = 0; i < ups; i++) votes.push({ user: `v${key}-${i}`, vote: 1 })
  for (let i = 0; i < downs + Math.max(-score, 0); i++) {
    votes.push({ user: `v${key}-d${i}`, vote: -1 })
  }
  return votes
}

export function buildSeed(now = Date.now()) {
  const at = (hoursAgo) => new Date(now - hoursAgo * HOUR).toISOString()

  const users = USERS.map(([id, username, daysAgo]) => ({
    id,
    username,
    role: 'user',
    created: at(daysAgo * 24)
  }))
  const author = (id) => {
    const { username, created } = users.find((u) => u.id === id)
    return { id, username, created }
  }

  const comment =
    (postId, postHoursAgo) =>
    ([by, after, body], i) => ({
      id: `${postId}c${i + 1}`,
      author: author(by),
      body,
      created: at(Math.max(postHoursAgo - after, 0.05))
    })

  const questions = QUESTIONS.map(
    ([id, by, ago, views, score, tags, title, text, answers, comments]) => ({
      id: String(id),
      author: author(by),
      title,
      text,
      tags,
      score,
      votes: votesFor(score, id),
      views,
      created: at(ago),
      comments: comments.map(comment(id, ago)),
      answers: answers.map(([aBy, after, aScore, aText, aComments], i) => {
        const aId = `${id}a${i + 1}`
        const aAgo = Math.max(ago - after, 0.1)
        return {
          id: aId,
          author: author(aBy),
          text: aText,
          score: aScore,
          votes: votesFor(aScore, id * 10 + i),
          created: at(aAgo),
          comments: aComments.map(comment(aId, aAgo))
        }
      })
    })
  )

  return { users, questions }
}

export const seedQuestionIds = QUESTIONS.map(([id, , , , , , title]) => ({
  id: String(id),
  title
}))

export const seedUsernames = USERS.map(([, username]) => username)
