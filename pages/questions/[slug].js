import slugify from 'slug'

import QuestionView from '../../components/questionView'
import { parseQuestionSlug } from '../../util/format'

const QuestionPage = ({ questionId, title }) => (
  <QuestionView key={questionId} questionId={questionId} initialTitle={title} />
)

// The static export pre-renders the seed questions; questions asked later in
// the browser are served by the 404 page, which renders them client-side.
export async function getStaticPaths() {
  if (process.env.STATIC_EXPORT) {
    const { seedQuestionIds } = await import('../../util/demo/seed')
    return {
      paths: seedQuestionIds.map(({ id, title }) => ({
        params: { slug: `${id}-${slugify(title)}` }
      })),
      fallback: false
    }
  }
  return { paths: [], fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  return { props: parseQuestionSlug(params.slug) }
}

export default QuestionPage
