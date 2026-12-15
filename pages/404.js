import { useSyncExternalStore } from 'react'
import Head from 'next/head'
import { Compass } from 'lucide-react'

import Layout from '../components/layout'
import Button from '../components/button'
import QuestionView from '../components/questionView'
import UserProfile from '../components/userProfile'
import { EmptyState } from '../components/states'
import { parseQuestionSlug } from '../util/format'

const subscribe = () => () => {}
const basePath = process.env.NEXT_PUBLIC_BASE_PATH

// On static hosting this page is served for every unknown URL. Questions and
// users created in the browser have no pre-rendered page, so render them here.
const NotFound = () => {
  const path = useSyncExternalStore(
    subscribe,
    () => window.location.pathname.slice(basePath.length).replace(/\/$/, ''),
    () => null
  )

  const question = path?.match(/^\/questions\/(\d[^/]*)$/)
  if (question) {
    const { questionId, title } = parseQuestionSlug(
      decodeURIComponent(question[1])
    )
    return <QuestionView questionId={questionId} initialTitle={title} />
  }

  const user = path?.match(/^\/users\/([^/]+)$/)
  if (user) return <UserProfile username={decodeURIComponent(user[1])} />

  return (
    <Layout>
      <Head>
        <title>Page not found · Heap</title>
      </Head>
      {path !== null && (
        <EmptyState
          icon={Compass}
          title="This page does not exist"
          action={
            <Button variant="primary" href="/">
              Browse questions
            </Button>
          }
        >
          The link may be old, or the question was deleted.
        </EmptyState>
      )}
    </Layout>
  )
}

export default NotFound
