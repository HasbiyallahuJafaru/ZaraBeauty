/* Slow or metered connections keep the still pictures. */
export const onSlowConnection = () => {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  return !!connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "")
}
