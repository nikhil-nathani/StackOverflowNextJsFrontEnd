import { useContext, useState } from 'react'
import Link from 'next/link'
import cn from 'classnames'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { Plus } from 'lucide-react'

import { AuthContext } from '../../store/auth'
import { FetchContext } from '../../store/fetch'
import ModalContext from '../../store/modal'

import Button from '../button'
import { TextArea, FormStatus } from '../field'
import { InlineText } from '../markdown'
import { fullDate, timeAgo } from '../../util/format'

import styles from './post.module.css'

const COLLAPSED_COUNT = 3

const Comment = ({ comment, isAsker, path, setQuestion }) => {
  const { authState, isAdmin } = useContext(AuthContext)
  const { authAxios } = useContext(FetchContext)
  const { author, body, created } = comment
  const canDelete =
    authState.userInfo?.username === author.username || isAdmin()

  const remove = async () => {
    if (!window.confirm('Delete this comment?')) return
    const { data } = await authAxios.delete(`/comment/${path}/${comment.id}`)
    setQuestion(data)
  }

  return (
    <li className={styles.comment}>
      <p>
        <InlineText>{body}</InlineText>
        <span className={styles.commentMeta}>
          {' – '}
          <Link
            href={`/users/${author.username}`}
            className={cn(styles.commentAuthor, isAsker && styles.commentAsker)}
          >
            {author.username}
          </Link>{' '}
          <time dateTime={created} title={fullDate(created)}>
            {timeAgo(created)}
          </time>
          {canDelete && (
            <button
              type="button"
              className={styles.textButton}
              onClick={remove}
            >
              delete
            </button>
          )}
        </span>
      </p>
    </li>
  )
}

const AddComment = ({ path, setQuestion, onDone }) => {
  const { authAxios } = useContext(FetchContext)

  return (
    <Formik
      validateOnBlur={false}
      initialValues={{ comment: '' }}
      validationSchema={Yup.object({
        comment: Yup.string()
          .required('Write a comment first.')
          .min(5, 'Comments need at least 5 characters.')
          .max(1000, 'Comments can be at most 1000 characters.')
      })}
      onSubmit={async (values, { setStatus }) => {
        try {
          const { data } = await authAxios.post(`/comment/${path}`, values)
          setQuestion(data)
          onDone()
        } catch (error) {
          setStatus(error.response?.data?.message ?? error.message)
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        status,
        handleChange,
        handleBlur,
        handleSubmit,
        isSubmitting
      }) => (
        <form className={styles.addComment} onSubmit={handleSubmit}>
          <TextArea
            id={`comment-${path.replace('/', '-')}`}
            name="comment"
            label="Your comment"
            hideLabel
            rows={2}
            autoFocus
            placeholder="Ask for clarification or suggest an improvement"
            value={values.comment}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.comment && errors.comment}
          />
          <FormStatus>{status}</FormStatus>
          <div className={styles.addCommentActions}>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              Add comment
            </Button>
            <Button variant="ghost" size="sm" onClick={onDone}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Formik>
  )
}

const CommentList = ({
  comments,
  askerId,
  questionId,
  answerId,
  setQuestion
}) => {
  const { isAuthenticated } = useContext(AuthContext)
  const { openAuth } = useContext(ModalContext)
  const [adding, setAdding] = useState(false)
  const [showAll, setShowAll] = useState(false)

  const path = answerId ? `${questionId}/${answerId}` : questionId
  const visible = showAll ? comments : comments.slice(0, COLLAPSED_COUNT)
  const hidden = comments.length - visible.length

  return (
    <div className={styles.comments}>
      {visible.length > 0 && (
        <ul className={styles.commentList} aria-label="Comments">
          {visible.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              isAsker={comment.author.id === askerId}
              path={path}
              setQuestion={setQuestion}
            />
          ))}
        </ul>
      )}

      {hidden > 0 && (
        <button
          type="button"
          className={styles.textButton}
          onClick={() => setShowAll(true)}
        >
          Show {hidden} more {hidden === 1 ? 'comment' : 'comments'}
        </button>
      )}

      {adding ? (
        <AddComment
          path={path}
          setQuestion={setQuestion}
          onDone={() => setAdding(false)}
        />
      ) : (
        <button
          type="button"
          className={styles.addCommentButton}
          onClick={() =>
            isAuthenticated() ? setAdding(true) : openAuth('login')
          }
        >
          <Plus aria-hidden="true" />
          Add a comment
        </button>
      )}
    </div>
  )
}

export default CommentList
