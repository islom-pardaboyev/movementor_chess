import { Link } from 'react-router'
import { BrandMark, BrandName } from '../../components/BrandMark.tsx'

export function Brand() {
  return (
    <div className="adm-row">
      <Link to="/" className="adm-brand">
        <BrandMark className="brand-mark" />
        <BrandName className="brand-name" />
      </Link>
      <span className="adm-tag">Admin</span>
    </div>
  )
}
