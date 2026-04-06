import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export interface Voter {
    id: bigint;
    aadhaarNumber: string;
    fullName: string;
    dateOfBirth: string;
    age: bigint;
    gender: string;
    houseNo: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    mobileNumber: string;
    photoUrl: string;
    familyGroupId: string;
    isActive: boolean;
}

export interface VotingHistory {
    id: bigint;
    voterId: bigint;
    electionName: string;
    electionDate: string;
    constituency: string;
}

export interface Application {
    id: bigint;
    referenceNumber: string;
    fullName: string;
    dateOfBirth: string;
    gender: string;
    aadhaarNumber: string;
    houseNo: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    mobileNumber: string;
    photoUrl: string;
    status: string;
    submittedAt: bigint;
}

export interface VoterLookupResult {
    voter: Voter;
    votingHistoryCount: bigint;
    eligibleFamilyMembers: bigint;
}

export type UserRole = { admin: null } | { user: null } | { guest: null };

export interface backendInterface {
    lookupVoterByAadhaar(aadhaarNumber: string): Promise<Option<VoterLookupResult>>;
    getVotingHistory(voterId: bigint): Promise<Array<VotingHistory>>;
    getApplicationByReference(referenceNumber: string): Promise<Option<Application>>;
    submitApplication(
        fullName: string,
        dateOfBirth: string,
        gender: string,
        aadhaarNumber: string,
        houseNo: string,
        street: string,
        city: string,
        state: string,
        pinCode: string,
        mobileNumber: string,
        photoUrl: string
    ): Promise<string>;
    getAllVoters(): Promise<Array<Voter>>;
    getAllApplications(): Promise<Array<Application>>;
    addVoter(
        aadhaarNumber: string,
        fullName: string,
        dateOfBirth: string,
        age: bigint,
        gender: string,
        houseNo: string,
        street: string,
        city: string,
        state: string,
        pinCode: string,
        mobileNumber: string,
        photoUrl: string,
        familyGroupId: string
    ): Promise<bigint>;
    updateVoter(
        id: bigint,
        aadhaarNumber: string,
        fullName: string,
        dateOfBirth: string,
        age: bigint,
        gender: string,
        houseNo: string,
        street: string,
        city: string,
        state: string,
        pinCode: string,
        mobileNumber: string,
        photoUrl: string,
        familyGroupId: string,
        isActive: boolean
    ): Promise<boolean>;
    deleteVoter(id: bigint): Promise<boolean>;
    approveApplication(applicationId: bigint): Promise<boolean>;
    rejectApplication(applicationId: bigint): Promise<boolean>;
    addVotingHistory(
        voterId: bigint,
        electionName: string,
        electionDate: string,
        constituency: string
    ): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    getCallerUserRole(): Promise<UserRole>;
    _initializeAccessControlWithSecret(userSecret: string): Promise<void>;
}
