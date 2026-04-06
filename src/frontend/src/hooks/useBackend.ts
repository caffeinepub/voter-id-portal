import type { backendInterface as BackendAPI } from "../backend.d";
import { useActor as useActorBase } from "./useActor";

/**
 * Returns the actor with the full typed backend interface from backend.d.ts.
 * The base useActor types it with the stub backendInterface from backend.ts;
 * we cast to the full API here.
 */
export function useBackend() {
  const { actor, isFetching } = useActorBase();
  return {
    actor: actor as unknown as BackendAPI | null,
    isFetching,
  };
}
