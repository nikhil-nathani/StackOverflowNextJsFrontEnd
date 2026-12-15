import Head from 'next/head'

import Layout from '../../components/layout'
import PageHeader from '../../components/pageHeader'
import AskForm from '../../components/askForm'

const Ask = () => (
  <Layout>
    <Head>
      <title>Ask a question · Heap</title>
    </Head>
    <PageHeader
      eyebrow="New question"
      title={
        <>
          Ask a <span className="mark">good</span> question
        </>
      }
      description="Specific titles and a small code sample get answered fastest. The preview shows exactly what readers will see."
    />
    <AskForm />
  </Layout>
)

export default Ask
