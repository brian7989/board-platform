/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "fragment RobotFields on Robot { id name status battery jobId }": typeof types.RobotFieldsFragmentDoc,
    "fragment PoseFields on RobotPose { robotId heading position { x y } }": typeof types.PoseFieldsFragmentDoc,
    "fragment JobFields on Job { id requestorId from to robotId status createdAt }": typeof types.JobFieldsFragmentDoc,
    "\n  query Snapshot {\n    floor {\n      width\n      depth\n      waypoints { id name kind position { x y } }\n      edges { id from to }\n    }\n    robots { ...RobotFields }\n    poses { ...PoseFields }\n    jobs { ...JobFields }\n    requestors { id name kind }\n  }\n": typeof types.SnapshotDocument,
    "\n  subscription FleetChanged {\n    fleetChanged {\n      robots { ...RobotFields }\n      poses { ...PoseFields }\n      jobs { ...JobFields }\n      removedJobIds\n    }\n  }\n": typeof types.FleetChangedDocument,
    "mutation CreateJob($input: NewJobInput!) { createJob(input: $input) { id } }": typeof types.CreateJobDocument,
    "mutation CancelJob($jobId: ID!) { cancelJob(jobId: $jobId) { id } }": typeof types.CancelJobDocument,
    "mutation PauseRobot($robotId: ID!) { pauseRobot(robotId: $robotId) { id } }": typeof types.PauseRobotDocument,
    "mutation ResumeRobot($robotId: ID!) { resumeRobot(robotId: $robotId) { id } }": typeof types.ResumeRobotDocument,
};
const documents: Documents = {
    "fragment RobotFields on Robot { id name status battery jobId }": types.RobotFieldsFragmentDoc,
    "fragment PoseFields on RobotPose { robotId heading position { x y } }": types.PoseFieldsFragmentDoc,
    "fragment JobFields on Job { id requestorId from to robotId status createdAt }": types.JobFieldsFragmentDoc,
    "\n  query Snapshot {\n    floor {\n      width\n      depth\n      waypoints { id name kind position { x y } }\n      edges { id from to }\n    }\n    robots { ...RobotFields }\n    poses { ...PoseFields }\n    jobs { ...JobFields }\n    requestors { id name kind }\n  }\n": types.SnapshotDocument,
    "\n  subscription FleetChanged {\n    fleetChanged {\n      robots { ...RobotFields }\n      poses { ...PoseFields }\n      jobs { ...JobFields }\n      removedJobIds\n    }\n  }\n": types.FleetChangedDocument,
    "mutation CreateJob($input: NewJobInput!) { createJob(input: $input) { id } }": types.CreateJobDocument,
    "mutation CancelJob($jobId: ID!) { cancelJob(jobId: $jobId) { id } }": types.CancelJobDocument,
    "mutation PauseRobot($robotId: ID!) { pauseRobot(robotId: $robotId) { id } }": types.PauseRobotDocument,
    "mutation ResumeRobot($robotId: ID!) { resumeRobot(robotId: $robotId) { id } }": types.ResumeRobotDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment RobotFields on Robot { id name status battery jobId }"): (typeof documents)["fragment RobotFields on Robot { id name status battery jobId }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment PoseFields on RobotPose { robotId heading position { x y } }"): (typeof documents)["fragment PoseFields on RobotPose { robotId heading position { x y } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment JobFields on Job { id requestorId from to robotId status createdAt }"): (typeof documents)["fragment JobFields on Job { id requestorId from to robotId status createdAt }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Snapshot {\n    floor {\n      width\n      depth\n      waypoints { id name kind position { x y } }\n      edges { id from to }\n    }\n    robots { ...RobotFields }\n    poses { ...PoseFields }\n    jobs { ...JobFields }\n    requestors { id name kind }\n  }\n"): (typeof documents)["\n  query Snapshot {\n    floor {\n      width\n      depth\n      waypoints { id name kind position { x y } }\n      edges { id from to }\n    }\n    robots { ...RobotFields }\n    poses { ...PoseFields }\n    jobs { ...JobFields }\n    requestors { id name kind }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  subscription FleetChanged {\n    fleetChanged {\n      robots { ...RobotFields }\n      poses { ...PoseFields }\n      jobs { ...JobFields }\n      removedJobIds\n    }\n  }\n"): (typeof documents)["\n  subscription FleetChanged {\n    fleetChanged {\n      robots { ...RobotFields }\n      poses { ...PoseFields }\n      jobs { ...JobFields }\n      removedJobIds\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateJob($input: NewJobInput!) { createJob(input: $input) { id } }"): (typeof documents)["mutation CreateJob($input: NewJobInput!) { createJob(input: $input) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CancelJob($jobId: ID!) { cancelJob(jobId: $jobId) { id } }"): (typeof documents)["mutation CancelJob($jobId: ID!) { cancelJob(jobId: $jobId) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation PauseRobot($robotId: ID!) { pauseRobot(robotId: $robotId) { id } }"): (typeof documents)["mutation PauseRobot($robotId: ID!) { pauseRobot(robotId: $robotId) { id } }"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation ResumeRobot($robotId: ID!) { resumeRobot(robotId: $robotId) { id } }"): (typeof documents)["mutation ResumeRobot($robotId: ID!) { resumeRobot(robotId: $robotId) { id } }"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;