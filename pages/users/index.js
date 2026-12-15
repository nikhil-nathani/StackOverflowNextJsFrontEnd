import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { Search, SearchX } from 'lucide-react'

import useApi from '../../hooks/useApi'

import Layout from '../../components/layout'
import PageHeader from '../../components/pageHeader'
import Segmented from '../../components/segmented'
import Avatar from '../../components/avatar'
import { TagList } from '../../components/tag'
import {
  EmptyState,
  ErrorState,
  LoadingRegion,
  Skeleton
} from '../../components/states'
import { monthYear, userStats } from '../../util/format'

import styles from '../../styles/pages.module.css'

const EMPTY = { score: 0, questions: 0, answers: 0, topTags: [] }

const UsersPage = () => {
  const { data: users, error, reload } = useApi('/users')
  const { data: questions } = useApi('/question')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('Score')

  const stats = questions ? userStats(questions) : new Map()
  const statsOf = (name) => stats.get(name) ?? EMPTY

  const needle = filter.trim().toLowerCase()
  const visible = (users ?? [])
    .filter((u) => u.username.toLowerCase().includes(needle))
    .sort((a, b) => {
      if (sort === 'Name') return a.username.localeCompare(b.username)
      if (sort === 'Newest') return new Date(b.created) - new Date(a.created)
      return statsOf(b.username).score - statsOf(a.username).score
    })

  return (
    <Layout>
      <Head>
        <title>Users · Heap</title>
      </Head>

      <PageHeader
        eyebrow="Users"
        title={
          <>
            The <span className="mark">people</span> answering
          </>
        }
        description="Everyone with an account. Score is the total of the votes on their questions and answers."
      />

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search aria-hidden="true" />
          <label htmlFor="user-filter" className="visually-hidden">
            Filter users
          </label>
          <input
            id="user-filter"
            type="search"
            placeholder="Filter by username"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            autoComplete="off"
          />
        </div>
        <Segmented
          label="Sort users"
          options={['Score', 'Newest', 'Name']}
          value={sort}
          onChange={setSort}
        />
      </div>

      {error ? (
        <ErrorState
          title="Could not load users"
          error={error}
          onRetry={reload}
        />
      ) : !users ? (
        <LoadingRegion label="Loading users" className={styles.grid}>
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className={styles.cardSkeleton} />
          ))}
        </LoadingRegion>
      ) : visible.length === 0 ? (
        <EmptyState icon={SearchX} title={`Nobody matches “${filter}”`} />
      ) : (
        <ul className={styles.grid}>
          {visible.map(({ id, username, created }) => {
            const s = statsOf(username)
            return (
              <li key={id} className={styles.card}>
                <div className={styles.user}>
                  <Avatar username={username} size="md" />
                  <div style={{ minWidth: 0 }}>
                    <Link
                      href={`/users/${username}`}
                      className={styles.userName}
                    >
                      {username}
                    </Link>
                    <span className={styles.userSince}>
                      joined {monthYear(created)}
                    </span>
                  </div>
                </div>
                <dl className={styles.userStats}>
                  <div>
                    <dt>score</dt>
                    <dd>{questions ? s.score : '–'}</dd>
                  </div>
                  <div>
                    <dt>questions</dt>
                    <dd>{questions ? s.questions : '–'}</dd>
                  </div>
                  <div>
                    <dt>answers</dt>
                    <dd>{questions ? s.answers : '–'}</dd>
                  </div>
                </dl>
                {s.topTags.length > 0 ? (
                  <TagList
                    tags={s.topTags.slice(0, 3)}
                    label={`${username}'s top tags`}
                  />
                ) : (
                  <p className={styles.cardNote}>No posts yet.</p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Layout>
  )
}

export default UsersPage
