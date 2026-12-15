import { useContext, useState } from 'react'
import { useRouter } from 'next/router'
import cn from 'classnames'
import { Check, Link2, Trash2 } from 'lucide-react'

import { AuthContext } from '../../store/auth'
import { FetchContext } from '../../store/fetch'

import Button from '../button'
import Byline from '../byline'
import Markdown from '../markdown'
import { TagList } from '../tag'
import PostVote from './vote'
import CommentList from './comments'

import styles from './post.module.css'

const Post = ({ post, question, setQuestion }) => {
  const isQuestion = post === question
  const answerId = isQuestion ? undefined : post.id

  const { authState, isAdmin } = useContext(AuthContext)
  const { authAxios } = useContext(FetchContext)
  const router = useRouter()
  const [copied, setCopied] = useState(false)

  const canDelete = authState.userInfo?.id === post.author.id || isAdmin()

  const share = async () => {
    const url =
      window.location.href.split('#')[0] +
      (answerId ? `#answer-${answerId}` : '')
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      window.prompt('Copy this link', url)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete this ${isQuestion ? 'question' : 'answer'}?`))
      return
    const { data } = await authAxios.delete(
      isQuestion
        ? `/question/${question.id}`
        : `/answer/${question.id}/${answerId}`
    )
    if (isQuestion) router.push('/')
    else setQuestion(data)
  }

  return (
    <article
      id={answerId ? `answer-${answerId}` : undefined}
      className={cn(styles.post, !isQuestion && styles.answer)}
      aria-label={isQuestion ? 'Question' : `Answer by ${post.author.username}`}
    >
      <div className={styles.voteColumn}>
        <PostVote
          score={post.score}
          votes={post.votes}
          questionId={question.id}
          answerId={answerId}
          setQuestion={setQuestion}
        />
      </div>

      <div className={styles.content}>
        <Markdown className={cn(isQuestion && styles.questionBody)}>
          {post.text}
        </Markdown>

        {isQuestion && <TagList tags={question.tags} className={styles.tags} />}

        <footer className={styles.footer}>
          <div className={styles.actions}>
            <Button variant="ghost" size="sm" onClick={share}>
              {copied ? (
                <Check aria-hidden="true" />
              ) : (
                <Link2 aria-hidden="true" />
              )}
              <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
            </Button>
            {canDelete && (
              <Button variant="danger" size="sm" onClick={remove}>
                <Trash2 aria-hidden="true" />
                Delete
              </Button>
            )}
          </div>
          <Byline
            card
            author={post.author}
            created={post.created}
            verb={isQuestion ? 'asked' : 'answered'}
            isAsker={!isQuestion && post.author.id === question.author.id}
          />
        </footer>

        <CommentList
          comments={post.comments}
          askerId={question.author.id}
          questionId={question.id}
          answerId={answerId}
          setQuestion={setQuestion}
        />
      </div>
    </article>
  )
}

export default Post
