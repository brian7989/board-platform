import { graphql } from "./generated";

// Every GraphQL operation the board uses. Edit here, then run `npm run codegen`.

const RobotFields = graphql(`fragment RobotFields on Robot { id name status battery jobId }`);
const PoseFields = graphql(`fragment PoseFields on RobotPose { robotId heading position { x y } }`);
const JobFields = graphql(`fragment JobFields on Job { id requestorId from to robotId status createdAt }`);

export const Snapshot = graphql(`
  query Snapshot {
    floor {
      width
      depth
      waypoints { id name kind position { x y } }
      edges { id from to }
    }
    robots { ...RobotFields }
    poses { ...PoseFields }
    jobs { ...JobFields }
    requestors { id name kind }
  }
`);

export const FleetChanged = graphql(`
  subscription FleetChanged {
    fleetChanged {
      robots { ...RobotFields }
      poses { ...PoseFields }
      jobs { ...JobFields }
      removedJobIds
    }
  }
`);

export const CreateJob = graphql(`mutation CreateJob($input: NewJobInput!) { createJob(input: $input) { id } }`);
export const CancelJob = graphql(`mutation CancelJob($jobId: ID!) { cancelJob(jobId: $jobId) { id } }`);
export const PauseRobot = graphql(`mutation PauseRobot($robotId: ID!) { pauseRobot(robotId: $robotId) { id } }`);
export const ResumeRobot = graphql(`mutation ResumeRobot($robotId: ID!) { resumeRobot(robotId: $robotId) { id } }`);
