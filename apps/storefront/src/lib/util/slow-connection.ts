/*
 * People who save data, or are on 2G, keep the still pictures. Not 3G: browsers
 * often report it for a moment on good connections, and the 3D is small.
 */
export const onSlowConnection = () => {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  return !!connection?.saveData || /2g/.test(connection?.effectiveType ?? "")
}
