import { useEffect } from 'react'
import { APP_NAME } from '@/lib/app'

/** Sets the browser tab title. Call it without a title to show the app name alone. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
  }, [title])
}
