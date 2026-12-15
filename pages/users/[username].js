import UserProfile from '../../components/userProfile'

const UserPage = ({ username }) => <UserProfile username={username} />

export async function getStaticPaths() {
  if (process.env.STATIC_EXPORT) {
    const { seedUsernames } = await import('../../util/demo/seed')
    return {
      paths: seedUsernames.map((username) => ({ params: { username } })),
      fallback: false
    }
  }
  return { paths: [], fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  return { props: { username: params.username } }
}

export default UserPage
