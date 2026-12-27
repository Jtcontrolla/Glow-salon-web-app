// Consistent dark title band at the top of inner pages.
export default function PageHeader({ eyebrow, title, intro, image }) {
  return (
    <header className="page-header" style={image ? { '--header-img': `url(${image})` } : undefined}>
      <div className="container page-header-inner fade-up">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {intro && <p className="page-header-intro">{intro}</p>}
      </div>
    </header>
  )
}
