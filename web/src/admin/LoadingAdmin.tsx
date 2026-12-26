import { LoadingStatus, Skeleton, SkeletonLines } from '../Loading.tsx';
import { AdminNav, type AdminPage } from './AdminNav.tsx';

interface LoadingAdminProps {
  page: AdminPage;
  title: string;
}

/** A page of admin whose numbers or messages are on their way. */
export function LoadingAdmin({ page, title }: LoadingAdminProps) {
  return (
    <div className="admin-page">
      <AdminNav page={page} />
      <h1>{title}</h1>
      <LoadingStatus />
      {[1, 2, 3].map((section) => (
        <Skeleton key={section} className="loading__blocks">
          <span className="loading__block">
            <SkeletonLines count={5} />
          </span>
        </Skeleton>
      ))}
    </div>
  );
}
