import { graphql } from "./gql";

// Every GraphQL operation the board uses. Edit here, then run `npm run codegen`.

export const Snapshot = graphql(`
  query Snapshot {
    floor {
      width
      depth
      waypoints { id name kind position { x y } }
      edges { id from to }
    }
    robots { id name status battery jobId }
    poses { robotId heading position { x y } }
    jobs { id requestorId from to robotId status createdAt }
    requestors { id name kind }
  }
`);

export const FleetChanged = graphql(`
  subscription FleetChanged {
    fleetChanged {
      robots { id name status battery jobId }
      poses { robotId heading position { x y } }
      jobs { id requestorId from to robotId status createdAt }
      removedJobIds
    }
  }
`);

export const CreateJob = graphql(`
  mutation CreateJob($input: NewJobInput!) {
    createJob(input: $input) { id }
  }
`);

export const CancelJob = graphql(`
  mutation CancelJob($jobId: ID!) {
    cancelJob(jobId: $jobId) { id }
  }
`);

export const PauseRobot = graphql(`
  mutation PauseRobot($robotId: ID!) {
    pauseRobot(robotId: $robotId) { id }
  }
`);

export const ResumeRobot = graphql(`
  mutation ResumeRobot($robotId: ID!) {
    resumeRobot(robotId: $robotId) { id }
  }
`);
