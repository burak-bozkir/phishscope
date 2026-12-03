export default function PageHeader({ title, description, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-[2.6rem] sm:leading-[1.05]">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-mute">{description}</p>}
      </div>
      {children}
    </div>
  )
}
