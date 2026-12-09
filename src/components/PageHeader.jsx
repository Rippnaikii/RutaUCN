import Brand from './Brand';
export default function PageHeader({ title, subtitle }) {
 return <header className="page-header"><Brand /><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</header>;
}
