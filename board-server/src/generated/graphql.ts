import type { WaypointKind } from '@your-org/board-sdk/contract';
import type { RobotStatus } from '@your-org/board-sdk/contract';
import type { RequestorKind } from '@your-org/board-sdk/contract';
import type { JobStatus } from '@your-org/board-sdk/contract';
import type { GraphQLResolveInfo } from 'graphql';
import type { Context } from '../server/context.js';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type EnumResolverSignature<T, AllowedValues = any> = { [key in keyof T]?: AllowedValues };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

/** A path between two waypoints, traversable in both directions. */
export type Edge = {
  __typename?: 'Edge';
  from: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  to: Scalars['ID']['output'];
};

export type FleetDelta = {
  __typename?: 'FleetDelta';
  jobs: Array<Job>;
  poses: Array<RobotPose>;
  removedJobIds: Array<Scalars['ID']['output']>;
  robots: Array<Robot>;
};

export type Floor = {
  __typename?: 'Floor';
  depth: Scalars['Float']['output'];
  edges: Array<Edge>;
  waypoints: Array<Waypoint>;
  width: Scalars['Float']['output'];
};

export type Job = {
  __typename?: 'Job';
  /** Milliseconds since the epoch. */
  createdAt: Scalars['Float']['output'];
  from: Scalars['ID']['output'];
  id: Scalars['ID']['output'];
  requestorId: Scalars['ID']['output'];
  robotId?: Maybe<Scalars['ID']['output']>;
  status: JobStatus;
  to: Scalars['ID']['output'];
};

export { JobStatus };

export type Mutation = {
  __typename?: 'Mutation';
  cancelJob: Job;
  createJob: Job;
  pauseRobot: Robot;
  resumeRobot: Robot;
};


export type MutationCancelJobArgs = {
  jobId: Scalars['ID']['input'];
};


export type MutationCreateJobArgs = {
  input: NewJobInput;
};


export type MutationPauseRobotArgs = {
  robotId: Scalars['ID']['input'];
};


export type MutationResumeRobotArgs = {
  robotId: Scalars['ID']['input'];
};

export type NewJobInput = {
  from: Scalars['ID']['input'];
  requestorId: Scalars['ID']['input'];
  to: Scalars['ID']['input'];
};

export type Query = {
  __typename?: 'Query';
  floor: Floor;
  jobs: Array<Job>;
  poses: Array<RobotPose>;
  requestors: Array<Requestor>;
  robots: Array<Robot>;
};

export type Requestor = {
  __typename?: 'Requestor';
  id: Scalars['ID']['output'];
  kind: RequestorKind;
  name: Scalars['String']['output'];
};

export { RequestorKind };

export type Robot = {
  __typename?: 'Robot';
  /** 0 (empty) to 1 (full), in whole percent steps. */
  battery: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  jobId?: Maybe<Scalars['ID']['output']>;
  name: Scalars['String']['output'];
  status: RobotStatus;
};

/** Where a robot is. Changes many times a second, so it is separate from Robot. */
export type RobotPose = {
  __typename?: 'RobotPose';
  heading: Scalars['Float']['output'];
  position: Vec2;
  robotId: Scalars['ID']['output'];
};

export { RobotStatus };

export type Subscription = {
  __typename?: 'Subscription';
  /**
   * Fires after each tick or action that changed something, with only the items that changed.
   * Requestors and the floor never change, so they are not part of it.
   */
  fleetChanged: FleetDelta;
};

export type Vec2 = {
  __typename?: 'Vec2';
  x: Scalars['Float']['output'];
  y: Scalars['Float']['output'];
};

export type Waypoint = {
  __typename?: 'Waypoint';
  id: Scalars['ID']['output'];
  kind: WaypointKind;
  name: Scalars['String']['output'];
  position: Vec2;
};

export { WaypointKind };



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Edge: ResolverTypeWrapper<Edge>;
  FleetDelta: ResolverTypeWrapper<FleetDelta>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Floor: ResolverTypeWrapper<Floor>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Job: ResolverTypeWrapper<Job>;
  JobStatus: JobStatus;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  NewJobInput: NewJobInput;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Requestor: ResolverTypeWrapper<Requestor>;
  RequestorKind: RequestorKind;
  Robot: ResolverTypeWrapper<Robot>;
  RobotPose: ResolverTypeWrapper<RobotPose>;
  RobotStatus: RobotStatus;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Subscription: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Vec2: ResolverTypeWrapper<Vec2>;
  Waypoint: ResolverTypeWrapper<Waypoint>;
  WaypointKind: WaypointKind;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  Edge: Edge;
  FleetDelta: FleetDelta;
  Float: Scalars['Float']['output'];
  Floor: Floor;
  ID: Scalars['ID']['output'];
  Job: Job;
  Mutation: Record<PropertyKey, never>;
  NewJobInput: NewJobInput;
  Query: Record<PropertyKey, never>;
  Requestor: Requestor;
  Robot: Robot;
  RobotPose: RobotPose;
  String: Scalars['String']['output'];
  Subscription: Record<PropertyKey, never>;
  Vec2: Vec2;
  Waypoint: Waypoint;
};

export type EdgeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Edge'] = ResolversParentTypes['Edge']> = {
  from?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type FleetDeltaResolvers<ContextType = Context, ParentType extends ResolversParentTypes['FleetDelta'] = ResolversParentTypes['FleetDelta']> = {
  jobs?: Resolver<Array<ResolversTypes['Job']>, ParentType, ContextType>;
  poses?: Resolver<Array<ResolversTypes['RobotPose']>, ParentType, ContextType>;
  removedJobIds?: Resolver<Array<ResolversTypes['ID']>, ParentType, ContextType>;
  robots?: Resolver<Array<ResolversTypes['Robot']>, ParentType, ContextType>;
};

export type FloorResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Floor'] = ResolversParentTypes['Floor']> = {
  depth?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  edges?: Resolver<Array<ResolversTypes['Edge']>, ParentType, ContextType>;
  waypoints?: Resolver<Array<ResolversTypes['Waypoint']>, ParentType, ContextType>;
  width?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type JobResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Job'] = ResolversParentTypes['Job']> = {
  createdAt?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  from?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  requestorId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  robotId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['JobStatus'], ParentType, ContextType>;
  to?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type JobStatusResolvers = EnumResolverSignature<{ ASSIGNED?: any, CANCELLED?: any, DELIVERING?: any, DONE?: any, PICKING_UP?: any, QUEUED?: any }, ResolversTypes['JobStatus']>;

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  cancelJob?: Resolver<ResolversTypes['Job'], ParentType, ContextType, RequireFields<MutationCancelJobArgs, 'jobId'>>;
  createJob?: Resolver<ResolversTypes['Job'], ParentType, ContextType, RequireFields<MutationCreateJobArgs, 'input'>>;
  pauseRobot?: Resolver<ResolversTypes['Robot'], ParentType, ContextType, RequireFields<MutationPauseRobotArgs, 'robotId'>>;
  resumeRobot?: Resolver<ResolversTypes['Robot'], ParentType, ContextType, RequireFields<MutationResumeRobotArgs, 'robotId'>>;
};

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  floor?: Resolver<ResolversTypes['Floor'], ParentType, ContextType>;
  jobs?: Resolver<Array<ResolversTypes['Job']>, ParentType, ContextType>;
  poses?: Resolver<Array<ResolversTypes['RobotPose']>, ParentType, ContextType>;
  requestors?: Resolver<Array<ResolversTypes['Requestor']>, ParentType, ContextType>;
  robots?: Resolver<Array<ResolversTypes['Robot']>, ParentType, ContextType>;
};

export type RequestorResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Requestor'] = ResolversParentTypes['Requestor']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  kind?: Resolver<ResolversTypes['RequestorKind'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type RequestorKindResolvers = EnumResolverSignature<{ OPERATOR?: any, STATION?: any }, ResolversTypes['RequestorKind']>;

export type RobotResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Robot'] = ResolversParentTypes['Robot']> = {
  battery?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  jobId?: Resolver<Maybe<ResolversTypes['ID']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RobotStatus'], ParentType, ContextType>;
};

export type RobotPoseResolvers<ContextType = Context, ParentType extends ResolversParentTypes['RobotPose'] = ResolversParentTypes['RobotPose']> = {
  heading?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  position?: Resolver<ResolversTypes['Vec2'], ParentType, ContextType>;
  robotId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
};

export type RobotStatusResolvers = EnumResolverSignature<{ CHARGING?: any, IDLE?: any, MOVING?: any, PAUSED?: any }, ResolversTypes['RobotStatus']>;

export type SubscriptionResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Subscription'] = ResolversParentTypes['Subscription']> = {
  fleetChanged?: SubscriptionResolver<ResolversTypes['FleetDelta'], "fleetChanged", ParentType, ContextType>;
};

export type Vec2Resolvers<ContextType = Context, ParentType extends ResolversParentTypes['Vec2'] = ResolversParentTypes['Vec2']> = {
  x?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  y?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type WaypointResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Waypoint'] = ResolversParentTypes['Waypoint']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  kind?: Resolver<ResolversTypes['WaypointKind'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  position?: Resolver<ResolversTypes['Vec2'], ParentType, ContextType>;
};

export type WaypointKindResolvers = EnumResolverSignature<{ CHARGER?: any, JUNCTION?: any, STATION?: any }, ResolversTypes['WaypointKind']>;

export type Resolvers<ContextType = Context> = {
  Edge?: EdgeResolvers<ContextType>;
  FleetDelta?: FleetDeltaResolvers<ContextType>;
  Floor?: FloorResolvers<ContextType>;
  Job?: JobResolvers<ContextType>;
  JobStatus?: JobStatusResolvers;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Requestor?: RequestorResolvers<ContextType>;
  RequestorKind?: RequestorKindResolvers;
  Robot?: RobotResolvers<ContextType>;
  RobotPose?: RobotPoseResolvers<ContextType>;
  RobotStatus?: RobotStatusResolvers;
  Subscription?: SubscriptionResolvers<ContextType>;
  Vec2?: Vec2Resolvers<ContextType>;
  Waypoint?: WaypointResolvers<ContextType>;
  WaypointKind?: WaypointKindResolvers;
};

