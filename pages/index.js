import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Inbox, Plus, SearchX, X } from 'lucide-react'

import useApi from '../hooks/useApi'

import Layout from '../components/layout'
import PageHeader from '../components/pageHeader'
import Segmented from '../components/segmented'
import Button from '../components/button'
import { QuestionList, QuestionListSkeleton } from '../components/question'
import { EmptyState, ErrorState } from '../components/states'
import { AboutCard, PopularTags, QuestionLinks } from '../components/rail'
import { plural } from '../util/format'

import styles from '../styles/pages.module.css'

const SORTS = {
  Newest: (a, b) => new Date(b.created) - new Date(a.created),
  Votes: (a, b) => b.score - a.score,
  Views: (a, b) => b.views - a.views,
  Unanswered: (a, b) => new Date(b.created) - new Date(a.created)
}

const matches = (q, query) => {
  const needle = query.toLowerCase()
  return (
    q.title.toLowerCase().includes(needle) ||
    q.text.toLowerCase().includes(needle) ||
    q.tags.some((t) => t.includes(needle))
  )
}

const HomePage = () => {
  const router = useRouter()
  const [sort, setSort] = useState('Newest')

  const tag = typeof router.query.tag === 'string' ? router.query.tag : null
  const search = typeof router.query.q === 'string' ? router.query.q.trim() : ''
  const path = !router.isReady
    ? null
    : tag
      ? `/questions/${encodeURIComponent(tag)}`
      : '/question'
  const { data, error, reload } = useApi(path)

  let questions = data ? [...data] : null
  if (questions && search)
    questions = questions.filter((q) => matches(q, search))
  if (questions && sort === 'Unanswered')
    questions = questions.filter((q) => !q.answers.length)
  questions?.sort(SORTS[sort])

  const answered = data?.filter((q) => q.answers.length).length ?? 0
  const unanswered = (data ?? []).filter((q) => !q.answers.length).slice(0, 4)

  const title = tag ? (
    <>
      Questions tagged <span className="mark">{tag}</span>
    </>
  ) : search ? (
    <>
      Results for <span className="mark">{search}</span>
    </>
  ) : (
    <>
      All <span className="mark">questions</span>
    </>
  )

  const description = data
    ? `${plural(data.length, 'question')}, ${answered} answered.`
    : 'Loading questions…'

  const clearFilter = (
    <Link href="/" className={styles.filter}>
      {tag ? `tag: ${tag}` : `search: ${search}`}
      <X aria-hidden="true" />
      <span className="visually-hidden">Clear filter</span>
    </Link>
  )

  return (
    <Layout
      rail={
        <>
          <PopularTags />
          {data && (
            <QuestionLinks
              title="Waiting for an answer"
              questions={unanswered}
              empty="Every question here has an answer."
            />
          )}
          <AboutCard questions={tag || search ? null : data} />
        </>
      }
    >
      <Head>
        <title>{`${tag ? `[${tag}] questions` : search ? `“${search}”` : 'Questions'} · Heap`}</title>
      </Head>

      <PageHeader
        eyebrow={tag ? 'Tag' : search ? 'Search' : 'Questions'}
        title={title}
        description={description}
        actions={
          <Button
            variant="primary"
            href="/questions/ask"
            className={styles.askButton}
          >
            <Plus aria-hidden="true" />
            Ask a question
          </Button>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          {(tag || search) && clearFilter}
          {questions && (
            <p className={styles.count} aria-live="polite">
              Showing {plural(questions.length, 'question')}
            </p>
          )}
        </div>
        <Segmented
          label="Sort questions"
          options={Object.keys(SORTS)}
          value={sort}
          onChange={setSort}
        />
      </div>

      {error ? (
        <ErrorState
          title="Could not load questions"
          error={error}
          onRetry={reload}
        />
      ) : !questions ? (
        <QuestionListSkeleton />
      ) : questions.length === 0 ? (
        <EmptyState
          icon={search ? SearchX : Inbox}
          title={
            sort === 'Unanswered' && data.length
              ? 'Nothing is waiting for an answer'
              : search
                ? `No questions match “${search}”`
                : tag
                  ? `No questions tagged ${tag} yet`
                  : 'No questions yet'
          }
          action={
            <Button variant="primary" href="/questions/ask">
              Ask the first one
            </Button>
          }
        >
          {search
            ? 'Try fewer words, or a tag name.'
            : 'Questions show up here as soon as someone asks.'}
        </EmptyState>
      ) : (
        <QuestionList questions={questions} activeTag={tag} />
      )}
    </Layout>
  )
}

export default HomePage
