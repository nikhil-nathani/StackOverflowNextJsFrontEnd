import Head from 'next/head'
import Link from 'next/link'
import { UserX } from 'lucide-react'

import useApi from '../../hooks/useApi'

import Layout from '../layout'
import Avatar from '../avatar'
import Button from '../button'
import { QuestionRow } from '../question'
import { TagList } from '../tag'
import { EmptyState, ErrorState, LoadingRegion, Skeleton } from '../states'
import {
  excerpt,
  monthYear,
  questionHref,
  timeAgo,
  userStats
} from '../../util/format'

import styles from './user-profile.module.css'

const UserProfile = ({ username }) => {
  const {
    data: user,
    error,
    reload
  } = useApi(`/user/${encodeURIComponent(username)}`)
  const { data: questions } = useApi('/question')

  const asked = questions?.filter((q) => q.author.username === username) ?? []
  const answered =
    questions?.flatMap((q) =>
      q.answers
        .filter((a) => a.author.username === username)
        .map((a) => ({ ...a, question: q }))
    ) ?? []
  const stats = questions && userStats(questions).get(username)

  return (
    <Layout>
      <Head>
        <title>{`${username} · Heap`}</title>
      </Head>

      {error?.response?.status === 404 ? (
        <EmptyState
          icon={UserX}
          title={`There is no user called ${username}`}
          action={<Button href="/users">See all users</Button>}
        />
      ) : error ? (
        <ErrorState
          title="Could not load this profile"
          error={error}
          onRetry={reload}
        />
      ) : !user ? (
        <LoadingRegion label="Loading profile" className={styles.skeleton}>
          <Skeleton width={72} height={72} />
          <Skeleton width={220} height={32} />
          <Skeleton width={160} />
        </LoadingRegion>
      ) : (
        <>
          <header className={styles.header}>
            <Avatar username={user.username} size="xl" />
            <div className={styles.identity}>
              <h1 className={styles.name}>{user.username}</h1>
              <p className={styles.since}>
                Member since {monthYear(user.created)}
              </p>
            </div>
          </header>

          <dl className={styles.stats}>
            {[
              ['Score', stats?.score ?? 0],
              ['Questions', asked.length],
              ['Answers', answered.length]
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{questions ? value : '–'}</dd>
              </div>
            ))}
          </dl>

          {stats?.topTags.length > 0 && (
            <section className={styles.section} aria-labelledby="top-tags">
              <h2 id="top-tags" className={styles.sectionTitle}>
                Top tags
              </h2>
              <TagList tags={stats.topTags.slice(0, 8)} label="Top tags" />
            </section>
          )}

          <section className={styles.section} aria-labelledby="user-questions">
            <h2 id="user-questions" className={styles.sectionTitle}>
              Questions <span className={styles.count}>{asked.length}</span>
            </h2>
            {questions && asked.length === 0 && (
              <p className={styles.none}>
                {user.username} has not asked anything yet.
              </p>
            )}
            <div>
              {asked.map((q) => (
                <QuestionRow key={q.id} question={q} />
              ))}
            </div>
          </section>

          <section className={styles.section} aria-labelledby="user-answers">
            <h2 id="user-answers" className={styles.sectionTitle}>
              Answers <span className={styles.count}>{answered.length}</span>
            </h2>
            {questions && answered.length === 0 && (
              <p className={styles.none}>
                {user.username} has not answered anything yet.
              </p>
            )}
            <ul className={styles.answers}>
              {answered
                .sort((a, b) => b.score - a.score)
                .map((a) => (
                  <li key={a.id} className={styles.answer}>
                    <span className={styles.score} title="Score">
                      {a.score}
                    </span>
                    <div>
                      <Link
                        href={`${questionHref(a.question)}#answer-${a.id}`}
                        className={styles.answerTitle}
                      >
                        {a.question.title}
                      </Link>
                      <p className={styles.answerExcerpt}>
                        {excerpt(a.text, 160)}
                      </p>
                      <span className={styles.when}>
                        answered {timeAgo(a.created)}
                      </span>
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        </>
      )}
    </Layout>
  )
}

export default UserProfile
