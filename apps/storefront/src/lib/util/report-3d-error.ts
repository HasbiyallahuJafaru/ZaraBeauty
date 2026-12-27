/*
 * The still picture stays when 3D can't start. The reason is kept on <html>, so
 * /phone-check.html can show why a phone has no 3D.
 */
export const report3dError = (error: unknown) => {
  document.documentElement.dataset.error3d = String(error)
}
