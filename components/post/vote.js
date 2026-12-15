import { useContext, useState } from 'react'
import cn from 'classnames'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { AuthContext } from '../../store/auth'
import { FetchContext } from '../../store/fetch'
import ModalContext from '../../store/modal'

import styles from './post.module.css'

const PostVote = ({ score, votes, questionId, answerId, setQuestion }) => {
  const { authState, isAuthenticated } = useContext(AuthContext)
  const { authAxios } = useContext(FetchContext)
  const { openAuth } = useContext(ModalContext)
  const [pending, setPending] = useState(false)

  const mine = votes.find((v) => v.user === authState.userInfo?.id)?.vote ?? 0

  const cast = async (direction) => {
    if (!isAuthenticated()) return openAuth('login')
    const action =
      mine === direction ? 'unvote' : direction === 1 ? 'upvote' : 'downvote'
    setPending(true)
    try {
      const { data } = await authAxios.get(
        `/votes/${action}/${questionId}/${answerId ?? ''}`
      )
      setQuestion(data)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={styles.vote}>
      <button
        type="button"
        className={cn(styles.voteButton, mine === 1 && styles.up)}
        aria-label={
          mine === 1 ? 'Remove your upvote' : 'Upvote: this is useful'
        }
        aria-pressed={mine === 1}
        disabled={pending}
        onClick={() => cast(1)}
      >
        <ChevronUp aria-hidden="true" />
      </button>
      <span
        className={cn(
          styles.score,
          score < 0 && styles.negative,
          mine && styles.voted
        )}
        aria-live="polite"
      >
        <span className="visually-hidden">Score: </span>
        {score}
      </span>
      <button
        type="button"
        className={cn(styles.voteButton, mine === -1 && styles.down)}
        aria-label={
          mine === -1 ? 'Remove your downvote' : 'Downvote: this is not useful'
        }
        aria-pressed={mine === -1}
        disabled={pending}
        onClick={() => cast(-1)}
      >
        <ChevronDown aria-hidden="true" />
      </button>
    </div>
  )
}

export default PostVote
