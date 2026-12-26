import { Link } from 'react-router'
import { BrandMark } from '../../components/BrandMark.tsx'

export const Mark = () => (
  <Link className="ws-mark" to="/" aria-label="MoveMentor">
    <BrandMark />
    MoveMentor
  </Link>
)
