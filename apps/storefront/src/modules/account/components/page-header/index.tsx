const AccountPageHeader = ({
  title,
  children,
}: {
  title: string
  children?: React.ReactNode
}) => (
  <div className="mb-6 flex flex-col gap-1.5 border-b border-ink/10 pb-5">
    <h1 className="zb-display text-[32px] leading-tight">{title}</h1>
    {children && (
      <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink-500">
        {children}
      </p>
    )}
  </div>
)

export default AccountPageHeader
