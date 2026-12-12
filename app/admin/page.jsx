import Admin from './Admin'
export const metadata = { title: 'Administration', robots: { index: false, follow: false, googleBot: { index: false, follow: false } }, alternates: { canonical: '/admin' } }
export default function Page(){return <Admin/>}
