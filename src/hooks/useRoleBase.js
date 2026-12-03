import { useAuth } from './useAuth';

/** Base path for the signed-in role, e.g. "/student". Shared pages build links with it. */
export function useRoleBase() {
  const { user } = useAuth();
  return `/${user?.role || 'student'}`;
}
