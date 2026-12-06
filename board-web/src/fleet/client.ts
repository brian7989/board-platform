import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import { print } from "graphql";
import { createClient } from "graphql-ws";

/** The few things createFleet and actions need from the GraphQL connection. */
export type GraphqlClient = {
  /** Runs a query or mutation. Rejects if the server answers with GraphQL errors. */
  run<Data, Variables>(document: TypedDocumentNode<Data, Variables>, variables: Variables): Promise<Data>;
  /** Starts a subscription. It resumes by itself after a reconnect. */
  listen<Data>(document: TypedDocumentNode<Data, Record<string, never>>, onData: (data: Data) => void): void;
  /** Calls `callback` every time the socket (re)connects, including the first time. */
  onConnected(callback: () => void): void;
};

export function createGraphqlClient(url: string): GraphqlClient {
  const socket = createClient({
    url,
    lazy: false, // connect right away, so the board fills without waiting for a first request
    retryAttempts: Infinity, // never give up: the server may restart
  });

  return {
    run(document, variables) {
      return new Promise((resolve, reject) => {
        let result: unknown;
        socket.subscribe(
          { query: print(document), variables: variables as Record<string, unknown> },
          {
            next: (value) => {
              if (value.errors) reject(value.errors);
              else result = value.data;
            },
            error: reject,
            complete: () => resolve(result as never),
          },
        );
      });
    },

    listen(document, onData) {
      socket.subscribe(
        { query: print(document) },
        {
          next: (value) => {
            if (value.data) onData(value.data as never);
          },
          // graphql-ws retries on its own; an error here means a GraphQL error in the stream.
          error: (error) => console.error("fleet subscription failed", error),
          complete: () => {},
        },
      );
    },

    onConnected(callback) {
      socket.on("connected", callback);
    },
  };
}
