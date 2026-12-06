import { BoardError, genericMessages } from "@your-org/board-sdk/contract";
import { GraphQLError } from "graphql";

/**
 * Only BoardError messages reach the client; everything else is "Action failed.", without a stack.
 * Execution wraps what a resolver throws in a located GraphQL error, so look at its `cause`.
 * (Not `instanceof GraphQLError`: the executor may come from a different copy of graphql.)
 */
export function toGraphQLError(error: unknown): GraphQLError {
  const cause = error instanceof Error && error.cause instanceof BoardError ? error.cause : error;
  if (!(cause instanceof BoardError)) console.error("unexpected error in a resolver", cause); // refusals are normal, not logged
  const [code, message] =
    cause instanceof BoardError ? [cause.code, cause.message] : ["FAILED", genericMessages.FAILED];
  return new GraphQLError(message, { extensions: { code } });
}
