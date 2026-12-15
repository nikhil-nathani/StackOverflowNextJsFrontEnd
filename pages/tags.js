import { useContext, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { Search, SearchX } from 'lucide-react'

import { TagContext } from '../store/tag'
import useApi from '../hooks/useApi'

import Layout from '../components/layout'
import PageHeader from '../components/pageHeader'
import Segmented from '../components/segmented'
import Tag from '../components/tag'
import { EmptyState, LoadingRegion, Skeleton } from '../components/states'
import { formatNumber, questionHref, timeAgo } from '../util/format'

import styles from '../styles/pages.module.css'

const TagsPage = () => {
  const { tags } = useContext(TagContext)
  const { data: questions } = useApi('/question')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('Popular')

  const max = tags?.[0]?.count ?? 1
  const needle = filter.trim().toLowerCase()
  const visible = (tags ?? [])
    .filter((t) => t._id.includes(needle))
    .sort((a, b) =>
      sort === 'Name' ? a._id.localeCompare(b._id) : b.count - a.count
    )

  const detailsOf = (name) => {
    const tagged = (questions ?? []).filter((q) => q.tags.includes(name))
    const latest = tagged.reduce(
      (best, q) =>
        !best || new Date(q.created) > new Date(best.created) ? q : best,
      null
    )
    return { answered: tagged.filter((q) => q.answers.length).length, latest }
  }

  return (
    <Layout>
      <Head>
        <title>Tags · Heap</title>
      </Head>

      <PageHeader
        eyebrow="Tags"
        title={
          <>
            Browse by <span className="mark">topic</span>
          </>
        }
        description="A tag groups questions on one subject. The bars on every tag chip show how busy it is next to the most-used tag."
      />

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search aria-hidden="true" />
          <label htmlFor="tag-filter" className="visually-hidden">
            Filter tags
          </label>
          <input
            id="tag-filter"
            type="search"
            placeholder="Filter by name"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            autoComplete="off"
          />
        </div>
        <Segmented
          label="Sort tags"
          options={['Popular', 'Name']}
          value={sort}
          onChange={setSort}
        />
      </div>

      {!tags ? (
        <LoadingRegion label="Loading tags" className={styles.grid}>
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className={styles.cardSkeleton} />
          ))}
        </LoadingRegion>
      ) : visible.length === 0 ? (
        <EmptyState icon={SearchX} title={`No tags match “${filter}”`}>
          Tags are lower case and use hyphens, like node.js or css-grid.
        </EmptyState>
      ) : (
        <ul className={styles.grid}>
          {visible.map(({ _id: name, count }) => {
            const { answered, latest } = detailsOf(name)
            return (
              <li key={name} className={styles.card}>
                <div className={styles.cardTop}>
                  <Tag name={name} />
                  <span className={styles.figure}>
                    <strong>{count}</strong>{' '}
                    {count === 1 ? 'question' : 'questions'}
                  </span>
                </div>
                <div className={styles.meter} aria-hidden="true">
                  <span style={{ width: `${(count / max) * 100}%` }} />
                </div>
                {questions && (
                  <p className={styles.cardNote}>
                    {answered} of {formatNumber(count)} answered
                    {latest && ` · newest ${timeAgo(latest.created)}`}
                  </p>
                )}
                {latest && (
                  <Link href={questionHref(latest)} className={styles.latest}>
                    {latest.title}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Layout>
  )
}

export default TagsPage
