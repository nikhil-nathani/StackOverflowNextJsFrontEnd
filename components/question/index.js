import Link from 'next/link'
import cn from 'classnames'

import { TagList } from '../tag'
import Byline from '../byline'
import { Skeleton, LoadingRegion } from '../states'
import { compact, excerpt, questionHref } from '../../util/format'

import styles from './question.module.css'

const Stat = ({ label, value, display = value, className }) => (
  <div className={cn(styles.stat, className)}>
    <dt className={styles.statLabel}>{label}</dt>
    <dd className={styles.statValue}>
      <span className={styles.number}>{display}</span>
    </dd>
  </div>
)

export const QuestionRow = ({ question, activeTag }) => {
  const { title, text, tags, author, created, score, answers, views } = question
  const summary = excerpt(text)

  return (
    <article className={styles.row}>
      <dl className={styles.stats}>
        <Stat
          label={Math.abs(score) === 1 ? 'vote' : 'votes'}
          value={score}
          className={score < 0 ? styles.negative : undefined}
        />
        <Stat
          label={answers.length === 1 ? 'answer' : 'answers'}
          value={answers.length}
          className={answers.length ? styles.answered : styles.unanswered}
        />
        <Stat
          label={views === 1 ? 'view' : 'views'}
          value={views}
          display={compact(views)}
          className={views >= 1000 ? styles.hot : undefined}
        />
      </dl>
      <div className={styles.body}>
        <h2 className={styles.title}>
          <Link href={questionHref(question)}>{title}</Link>
        </h2>
        {summary && <p className={styles.excerpt}>{summary}</p>}
        <div className={styles.meta}>
          <TagList tags={tags} active={activeTag} />
          <Byline author={author} created={created} verb="asked" />
        </div>
      </div>
    </article>
  )
}

export const QuestionListSkeleton = ({ rows = 6 }) => (
  <LoadingRegion label="Loading questions">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className={styles.row} aria-hidden="true">
        <div className={styles.stats}>
          {[0, 1, 2].map((n) => (
            <div key={n} className={styles.stat}>
              <Skeleton
                width={34}
                height={30}
                className={styles.skeletonStat}
              />
            </div>
          ))}
        </div>
        <div className={styles.body}>
          <Skeleton width={`${70 - (i % 3) * 12}%`} height={22} />
          <Skeleton width="92%" />
          <Skeleton width="58%" />
          <div className={styles.meta}>
            <Skeleton width={150} height={24} />
            <Skeleton width={160} height={18} />
          </div>
        </div>
      </div>
    ))}
  </LoadingRegion>
)

export const QuestionList = ({ questions, activeTag }) => (
  <div className={styles.list}>
    <div className={styles.columns} aria-hidden="true">
      <span>Votes</span>
      <span>Answers</span>
      <span>Views</span>
      <span className={styles.columnsQuestion}>Question</span>
    </div>
    {questions.map((question) => (
      <QuestionRow
        key={question.id}
        question={question}
        activeTag={activeTag}
      />
    ))}
  </div>
)
