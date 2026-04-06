import { useQuery } from "@tanstack/react-query";
import type { Application, Voter } from "../backend.d";
import { useBackend } from "./useBackend";

export function useGetAllVoters() {
  const { actor, isFetching } = useBackend();
  return useQuery<Voter[]>({
    queryKey: ["voters"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllVoters();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllApplications() {
  const { actor, isFetching } = useBackend();
  return useQuery<Application[]>({
    queryKey: ["applications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllApplications();
    },
    enabled: !!actor && !isFetching,
  });
}
