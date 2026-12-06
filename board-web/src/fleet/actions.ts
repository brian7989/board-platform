import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { BoardError, genericMessages, type Actions } from "@your-org/board-sdk/contract";
import type { GraphqlClient } from "./client";
import { CancelJob, CreateJob, PauseRobot, ResumeRobot } from "./documents";
import { toBoardError } from "./toBoardError";

const timeoutMs = 5000;

/** Each action is one GraphQL mutation. `Actions` is typed, so a missing action fails the type check. */
export function createActions(client: GraphqlClient): Actions {
  /** Runs a mutation; gives up after 5 s, and turns every failure into a BoardError. */
  async function call<Data, Variables>(document: TypedDocumentNode<Data, Variables>, variables: Variables): Promise<Data> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new BoardError("UNAVAILABLE", genericMessages.UNAVAILABLE)), timeoutMs);
    });
    try {
      return await Promise.race([client.run(document, variables), timeout]);
    } catch (error) {
      throw toBoardError(error);
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    jobs: {
      create: async (job) => (await call(CreateJob, { input: job })).createJob.id,
      cancel: async (id) => void (await call(CancelJob, { jobId: id })),
    },
    robots: {
      pause: async (id) => void (await call(PauseRobot, { robotId: id })),
      resume: async (id) => void (await call(ResumeRobot, { robotId: id })),
    },
  };
}
