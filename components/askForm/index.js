import { useContext } from 'react'
import { useRouter } from 'next/router'
import { Formik } from 'formik'
import * as Yup from 'yup'

import { FetchContext } from '../../store/fetch'
import { AuthContext } from '../../store/auth'
import { TagContext } from '../../store/tag'
import ModalContext from '../../store/modal'

import Button from '../button'
import Markdown from '../markdown'
import MarkdownEditor from '../markdownEditor'
import TagInput from '../tagInput'
import { FormInput, FormStatus } from '../field'
import { TagList } from '../tag'
import { questionHref } from '../../util/format'

import styles from './ask-form.module.css'

const schema = Yup.object({
  title: Yup.string()
    .trim()
    .required('Add a title.')
    .min(15, 'Titles need at least 15 characters.')
    .max(150, 'Titles can be at most 150 characters.'),
  text: Yup.string()
    .required('Describe the problem.')
    .min(30, 'The body needs at least 30 characters.')
    .max(30000, 'The body can be at most 30,000 characters.'),
  tags: Yup.array()
    .min(1, 'Add at least one tag.')
    .max(5, 'Use at most 5 tags.')
    .of(Yup.string().max(15, 'Tags can be at most 15 characters.'))
})

const Preview = ({ values }) => (
  <aside className={styles.preview} aria-labelledby="preview-title">
    <div className={styles.previewBar}>
      <h2 id="preview-title" className={styles.previewLabel}>
        Preview
      </h2>
      <span className={styles.live}>
        <span className={styles.liveDot} aria-hidden="true" />
        updates as you type
      </span>
    </div>
    <div className={styles.previewBody}>
      {values.title.trim() ? (
        <p className={styles.previewTitle}>{values.title}</p>
      ) : (
        <p className={`${styles.previewTitle} ${styles.placeholder}`}>
          Your title appears here
        </p>
      )}
      {values.tags.length > 0 && (
        <TagList tags={values.tags} label="Preview tags" />
      )}
      {values.text.trim() ? (
        <Markdown>{values.text}</Markdown>
      ) : (
        <p className={styles.placeholder}>
          The body renders here, with code blocks highlighted the way readers
          will see them.
        </p>
      )}
    </div>
  </aside>
)

const AskForm = () => {
  const router = useRouter()
  const { authAxios } = useContext(FetchContext)
  const { isAuthenticated } = useContext(AuthContext)
  const { reloadTags } = useContext(TagContext)
  const { openAuth } = useContext(ModalContext)

  return (
    <Formik
      validateOnBlur={false}
      initialValues={{ title: '', text: '', tags: [] }}
      validationSchema={schema}
      onSubmit={async (values, { setStatus, setSubmitting }) => {
        if (!isAuthenticated()) {
          setSubmitting(false)
          openAuth('login')
          return
        }
        try {
          const { data } = await authAxios.post('/questions', values)
          reloadTags()
          router.push(data?.id ? questionHref(data) : '/')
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
        setFieldValue,
        resetForm,
        isSubmitting,
        dirty
      }) => (
        <form className={styles.grid} onSubmit={handleSubmit} noValidate>
          <div className={styles.form}>
            <FormInput
              id="title"
              name="title"
              label="Title"
              step="01"
              hint="Be specific, as if you were asking a colleague at the next desk."
              placeholder="e.g. Why does my Postgres query skip the index on email?"
              autoComplete="off"
              max={150}
              value={values.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.title && errors.title}
            />

            <MarkdownEditor
              id="text"
              name="text"
              label="Details"
              step="02"
              hint="What are you trying to do, what did you try, and what happened instead? Paste the smallest code that shows it."
              placeholder={
                'Describe the problem.\n\n```js\n// the code that fails\n```'
              }
              rows={12}
              previewTab={false}
              value={values.text}
              onChange={handleChange}
              onValueChange={(v) => setFieldValue('text', v)}
              onBlur={handleBlur}
              error={touched.text && errors.text}
            />

            <TagInput
              id="tags"
              label="Tags"
              step="03"
              hint="Up to five. Press Enter or comma after each one."
              value={values.tags}
              onChange={(tags) => setFieldValue('tags', tags, true)}
              onBlur={handleBlur}
              error={touched.tags && errors.tags}
            />

            <FormStatus>{status}</FormStatus>

            <div className={styles.actions}>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Post your question
              </Button>
              {dirty && (
                <Button variant="ghost" onClick={() => resetForm()}>
                  Discard
                </Button>
              )}
              {!isAuthenticated() && (
                <p className={styles.note}>
                  You will be asked to log in before it posts.
                </p>
              )}
            </div>
          </div>

          <Preview values={values} />
        </form>
      )}
    </Formik>
  )
}

export default AskForm
