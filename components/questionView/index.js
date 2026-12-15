import { useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { SearchX } from 'lucide-react'

import SiteConfig from '../../site.config'
import useApi from '../../hooks/useApi'

import Layout from '../layout'
import Post from '../post'
import AddAnswer from '../addAnswer'
import Segmented from '../segmented'
import Button from '../button'
import { EmptyState, ErrorState, LoadingRegion, Skeleton } from '../states'
import { PopularTags, QuestionLinks } from '../rail'
import { fullDate, plural, timeAgo } from '../../util/format'

import styles from './question-view.module.css'

const SORTS = {
  Votes: (a, b) => b.score - a.score,
  Newest: (a, b) => new Date(b.created) - new Date(a.created),
  Oldest: (a, b) => new Date(a.created) - new Date(b.created)
}

const RelatedRail = ({ question }) => {
  const { data: all } = useApi('/question')
  const related = (all ?? [])
    .filter((q) => q.id !== question.id)
    .map((q) => ({
      q,
      shared: q.tags.filter((t) => question.tags.includes(t)).length
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || b.q.score - a.q.score)
    .slice(0, 5)
    .map(({ q }) => q)

  return (
    <>
      {all && (
        <QuestionLinks
          title="Related questions"
          questions={related}
          empty="Nothing else shares these tags yet."
        />
      )}
      <PopularTags limit={6} />
    </>
  )
}

const QuestionSkeleton = () => (
  <LoadingRegion label="Loading question" className={styles.skeleton}>
    <Skeleton width={160} height={14} />
    <Skeleton width="85%" height={40} />
    <Skeleton width={280} height={16} />
    <div className={styles.skeletonBody}>
      <Skeleton width="100%" />
      <Skeleton width="96%" />
      <Skeleton width="60%" />
      <Skeleton width="100%" height={160} />
    </div>
  </LoadingRegion>
)

const QuestionView = ({ questionId, initialTitle }) => {
  const router = useRouter()
  const {
    data: question,
    error,
    reload,
    setData
  } = useApi(`/question/${questionId}`)
  const [sort, setSort] = useState('Votes')

  const title = question?.title ?? initialTitle
  const answers = question ? [...question.answers].sort(SORTS[sort]) : []
  const notFound = error?.response?.status === 404

  return (
    <Layout rail={question && <RelatedRail question={question} />}>
      <Head>
        <title>{`${title} · Heap`}</title>
        <link
          rel="canonical"
          href={SiteConfig.siteUrl + router.asPath.split('#')[0]}
        />
      </Head>

      {notFound ? (
        <EmptyState
          icon={SearchX}
          title="This question does not exist"
          action={<Button href="/">Back to questions</Button>}
        >
          It may have been deleted, or the link is wrong.
        </EmptyState>
      ) : error ? (
        <ErrorState
          title="Could not load this question"
          error={error}
          onRetry={reload}
        />
      ) : !question ? (
        <QuestionSkeleton />
      ) : (
        <>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/">Questions</Link>
            <span aria-hidden="true">/</span>
            <Link href={{ pathname: '/', query: { tag: question.tags[0] } }}>
              {question.tags[0]}
            </Link>
          </nav>

          <header className={styles.header}>
            <h1 className={styles.title}>{question.title}</h1>
            <dl className={styles.meta}>
              <div>
                <dt>Asked</dt>
                <dd>
                  <time
                    dateTime={question.created}
                    title={fullDate(question.created)}
                  >
                    {timeAgo(question.created)}
                  </time>
                </dd>
              </div>
              <div>
                <dt>Viewed</dt>
                <dd>{plural(question.views, 'time')}</dd>
              </div>
              <div>
                <dt>Answers</dt>
                <dd>{question.answers.length}</dd>
              </div>
            </dl>
          </header>

          <Post post={question} question={question} setQuestion={setData} />

          <section className={styles.answers} aria-labelledby="answers-title">
            <div className={styles.answersHeader}>
              <h2 id="answers-title" className={styles.answersTitle}>
                {question.answers.length}{' '}
                <span className="mark">
                  {question.answers.length === 1 ? 'answer' : 'answers'}
                </span>
              </h2>
              {question.answers.length > 1 && (
                <Segmented
                  label="Sort answers"
                  options={Object.keys(SORTS)}
                  value={sort}
                  onChange={setSort}
                />
              )}
            </div>

            {answers.length === 0 ? (
              <EmptyState compact title="No answers yet">
                If you know the fix, or even part of it, write it up below.
              </EmptyState>
            ) : (
              answers.map((answer) => (
                <Post
                  key={answer.id}
                  post={answer}
                  question={question}
                  setQuestion={setData}
                />
              ))
            )}
          </section>

          <AddAnswer question={question} setQuestion={setData} />
        </>
      )}
    </Layout>
  )
}

export default QuestionView
