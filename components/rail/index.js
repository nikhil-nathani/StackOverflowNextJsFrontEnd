import { useContext } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { TagContext } from '../../store/tag'
import SiteConfig from '../../site.config'
import Tag from '../tag'
import { Skeleton } from '../states'
import { questionHref, timeAgo } from '../../util/format'

import styles from './rail.module.css'

export const RailCard = ({ title, children }) => (
  <section className={styles.card} aria-label={title}>
    <h2 className={styles.title}>{title}</h2>
    {children}
  </section>
)

export const PopularTags = ({ limit = 8 }) => {
  const { tags } = useContext(TagContext)

  return (
    <RailCard title="Popular tags">
      {!tags ? (
        <Skeleton height={120} />
      ) : (
        <ul className={styles.tagRows}>
          {tags.slice(0, limit).map(({ _id, count }) => (
            <li key={_id}>
              <Tag name={_id} />
              <span className={styles.count}>× {count}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href="/tags" className={styles.more}>
        All tags
      </Link>
    </RailCard>
  )
}

export const QuestionLinks = ({ title, questions, empty }) => (
  <RailCard title={title}>
    {questions.length === 0 ? (
      <p className={styles.note}>{empty}</p>
    ) : (
      <ul className={styles.links}>
        {questions.map((q) => (
          <li key={q.id}>
            <span className={styles.score} title={`Score ${q.score}`}>
              {q.score}
            </span>
            <div>
              <Link href={questionHref(q)} className={styles.link}>
                {q.title}
              </Link>
              <span className={styles.when}>asked {timeAgo(q.created)}</span>
            </div>
          </li>
        ))}
      </ul>
    )}
  </RailCard>
)

export const AboutCard = ({ questions }) => {
  const answers = questions?.reduce((n, q) => n + q.answers.length, 0)
  const people = questions && new Set(questions.map((q) => q.author.id)).size

  return (
    <RailCard title="About heap">
      <p className={styles.note}>
        A Stack Overflow-style forum: ask a question, answer one, vote on what
        helped.
      </p>
      {questions && (
        <dl className={styles.figures}>
          <div>
            <dt>questions</dt>
            <dd>{questions.length}</dd>
          </div>
          <div>
            <dt>answers</dt>
            <dd>{answers}</dd>
          </div>
          <div>
            <dt>askers</dt>
            <dd>{people}</dd>
          </div>
        </dl>
      )}
      <a href={SiteConfig.repoUrl} className={styles.more}>
        Source on GitHub <ArrowUpRight aria-hidden="true" />
      </a>
    </RailCard>
  )
}
