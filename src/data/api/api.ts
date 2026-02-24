import { Platform } from "react-native";
import * as Application from "expo-application";

const buildNumber = Application.nativeBuildVersion;

/**
 * Api class encapsulates all of the api calls to the backend and provides default handling for
 * some standard errors and responses. Some of the errors are automatically logged to slack
 * based on the error handling implementation.
 */

import { errors } from "./errors";
import { parseJsonResponse, withTimeout } from "./helper";
import { urls, testNumbers } from "env_config";
import { UploadFileService } from "shared/services/uploadFile";

import type {
  AppointmentsIndexResponse,
  VisitResponse,
  VisitSummaryResponse,
  PatientComplaintsResponse,
  PatientVitalsResponse,
  PatientDocumentsResponse,
  MedicalComplaintsResponse,
  MedicalDiagnosisResponse,
  DrugResponse,
  SupportedAppVersionsResponse,
  RequiredPolicyVersionsResponse,
  ValidateOtpResponse,
  ExerciseResponse,
  DietResponse,
  TestingCodesResponse,
  QualificationResponse,
  DrugFrequencyResponse,
  DrugIntakePatternResponse,
  StartCallResponse,
} from "./types";

export class Api {
  private baseUrl: string;
  private token: string;
  constructor(baseUrl?: string, token?: string) {
    this.baseUrl = baseUrl || urls.production;
    this.token = token || "";
  }

  /**
   * Getter for the base url being used by the api instace to make requests
   */
  get baseurl() {
    return this.baseUrl;
  }

  /**
   * Getter for the auth token being used by the api instance to make requests
   */
  get authToken() {
    return this.token;
  }

  private async getWithAuth<T>(
    url: URL,
    headers?: Record<string, string>
  ): Promise<T> {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/json",
        ...headers,
      },
    });
    return parseJsonResponse<T>(response);
  }

  async getAppointments(
    queryParams?: URLSearchParams
  ): Promise<AppointmentsIndexResponse> {
    // Boilerplate setup of the request
    const endpoint = "/api/v2/doctor/appointments";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    if (queryParams) {
      url.search = queryParams.toString();
    }

    return this.getWithAuth<AppointmentsIndexResponse>(url);
  }

  async requestOtp(mobileNumber: string): Promise<any> {
    // if request for otp is made using a test number, update to have all
    // subsequent requests be stored to the staging base url
    if (testNumbers.includes(mobileNumber)) {
      this.baseUrl = urls.staging;
    }
    const endpoint = "/api/v1/verifications";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    console.log("url: ", url.toString());

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile_number: mobileNumber,
        type: "mobile",
        application: "doctor",
      }),
    });
    return parseJsonResponse<any>(response);
  }

  async validateOtp(
    mobileNumber: string,
    otp: string
  ): Promise<ValidateOtpResponse> {
    if (testNumbers.includes(mobileNumber)) {
      this.baseUrl = urls.staging;
    }

    const endpoint = "/api/v1/verifications";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    console.log("url: ", url.toString());

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile_number: mobileNumber,
        type: "mobile",
        otp,
      }),
    });
    return parseJsonResponse(response);
  }

  async getVisitDetails(visitId: string | number): Promise<VisitResponse> {
    const endpoint = `/api/v2/doctor/visits/${visitId}/details`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<VisitResponse>(url);
  }

  async getVisitSummary(visitId: string): Promise<VisitSummaryResponse> {
    const endpoint = `/api/v2/doctor/visits/${visitId}/shared-history`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<VisitSummaryResponse>(url);
  }

  async getPatientComplaints(
    visitId: string
  ): Promise<PatientComplaintsResponse> {
    const endpoint = `/api/v2/doctor/visits/${visitId}/shared-complaints`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<PatientComplaintsResponse>(url);
  }

  async getPatientVitals(visitId: string): Promise<PatientVitalsResponse> {
    const endpoint = `/api/v2/doctor/visits/${visitId}/shared-vitals`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<PatientVitalsResponse>(url);
  }

  async getPatientDocuments(
    visitId: string
  ): Promise<PatientDocumentsResponse> {
    const endpoint = `/api/v2/doctor/visits/${visitId}/shared-documents`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<PatientDocumentsResponse>(url);
  }

  async getMedicalComplaints(
    queryParams?: URLSearchParams
  ): Promise<MedicalComplaintsResponse> {
    const endpoint = "/api/v2/medical-complaints";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      url.search = queryParams.toString();
    }

    return this.getWithAuth<MedicalComplaintsResponse>(url);
  }

  async getMedicalDiagnosis(
    queryParams?: URLSearchParams
  ): Promise<MedicalDiagnosisResponse> {
    const endpoint = "/api/v2/doctor/diagnosis-codes";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      url.search = queryParams.toString();
    }

    return this.getWithAuth<MedicalDiagnosisResponse>(url);
  }

  async searchMedicine(queryParams: URLSearchParams): Promise<DrugResponse> {
    const endpoint = "/api/v1/get_drug_data";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    queryParams.set("act", "unmapped_products");
    // the search here requires the query param `term` to be set
    url.search = queryParams.toString();

    return this.getWithAuth<DrugResponse>(url);
  }

  async initiateAccountCreation(
    name: string,
    mobile: string,
    email: string
  ): Promise<void> {
    if (testNumbers.includes(mobile)) {
      this.baseUrl = urls.staging;
    }
    const endpoint = "/api/v2/doctor/signup";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    console.log("Initiating account creation to url: ", url.toString());

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user: {
          name,
          mobile,
          email,
        },
      }),
    });
    return parseJsonResponse<void>(response);
  }

  async verifyNewUser(u: {
    name: string;
    mobile: string;
    email: string;
    mobileOtp: string;
    emailOtp: string;
  }): Promise<any> {
    if (testNumbers.includes(u.mobile)) {
      this.baseUrl = urls.staging;
    }
    const endpoint = "/api/v2/doctor/signup/verify";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user: {
          name: u.name,
          mobile: u.mobile,
          email: u.email,
          mobileOtp: u.mobileOtp,
          emailOtp: u.emailOtp,
        },
      }),
    });
    return parseJsonResponse<any>(response);
  }

  async submitProfile(profile: FormData, id: string): Promise<void> {
    const endpoint = `/api/v2/doctor/users/${id}`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/json",
      },
      body: profile,
    });
    return parseJsonResponse<void>(response);
  }

  newUploader(
    config: Omit<
      ConstructorParameters<typeof UploadFileService>[0],
      "baseUrl" | "token"
    >
  ) {
    return new UploadFileService({
      ...config,
      baseUrl: `${this.baseUrl}/api/v2`,
      token: this.token,
    });
  }

  private async getSupportedAppVersions() {
    const endpoint = "/api/v1/app-versions/supported?app-type=doctor";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), { method: "GET" });
    return parseJsonResponse<SupportedAppVersionsResponse>(response);
  }

  private async getCurrentPolicies() {
    const endpoint = "/api/v1/policies/versions/required?app-type=doctor";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), { method: "GET" });
    return parseJsonResponse<RequiredPolicyVersionsResponse>(response);
  }

  async isCurrentVersionOkay() {
    const currentPlatform = Platform.OS;
    assertSupportedPlatform(currentPlatform);

    if (!buildNumber) {
      throw new Error("Build number not found");
    }

    try {
      const apps = await this.getSupportedAppVersions();
      if (currentPlatform === "ios") {
        // create number for comparison from buildNumber which is of the format 2.1.7
        const buildN = Number(buildNumber.split(".").join(""));
        const minBuildN = Number(
          apps.ios.minSupported.build.toString().split(".").join("")
        );
        return buildN >= minBuildN;
      }
      return (
        Number(buildNumber) >= Number(apps[currentPlatform].minSupported.build)
      );
    } catch (e) {
      // TODO: Report this to logger
      console.error("Error getting supported app versions", e);
      return true;
    }
  }

  async arePoliciesOkay(
    userPolicies: Record<
      keyof Awaited<ReturnType<Api["getCurrentPolicies"]>>["policies"],
      number | undefined
    >
  ) {
    const { policies } = await this.getCurrentPolicies();
    const requiredPolicies = Object.keys(policies) as (keyof typeof policies)[];

    if (!userPolicies) {
      return requiredPolicies;
    }

    return requiredPolicies.filter(
      (p) => userPolicies[p] === undefined || userPolicies[p] < policies[p]
    );
  }

  /**
   * This method is intentionally using the params passed baseUrl and token
   * to allow for this method to be used without having to rely on the native
   * api instance from the provider.
   */
  static async getProfile(
    id: number,
    token: string,
    baseUrl: string
  ): Promise<Pick<ValidateOtpResponse, "user">> {
    const endpoint = `/api/v2/doctor/users/${id}`;
    const url = new URL(`${baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    return parseJsonResponse<Pick<ValidateOtpResponse, "user">>(response);
  }

  async postPushToken(pushToken: string, userId: string) {
    const endpoint = `/api/v2/users/${userId}/push-token`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pushToken: pushToken,
      }),
    });

    return parseJsonResponse<unknown>(response);
  }

  async getExercises(queryParams?: URLSearchParams) {
    const endpoint = "/api/v2/doctor/exercises";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      url.search = queryParams.toString();
    }

    return this.getWithAuth<ExerciseResponse>(url);
  }

  async getDietNotes(queryParams?: URLSearchParams) {
    const endpoint = "/api/v2/doctor/diet-notes";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      url.search = queryParams.toString();
    }

    return this.getWithAuth<DietResponse>(url);
  }

  async getTestingCodes(queryParams?: URLSearchParams) {
    const endpoint = "/api/v2/doctor/testing-codes";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    if (queryParams) {
      url.search = queryParams.toString();
    }

    return await this.getWithAuth<TestingCodesResponse>(url);
  }

  async getQualifications() {
    const endpoint = "/api/v2/doctor/qualifications";
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return await this.getWithAuth<QualificationResponse>(url);
  }

  async getDrugFrequencies() {
    const endpoint = "/api/v1/static/drug-frequencies";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    return await this.getWithAuth<DrugFrequencyResponse>(url);
  }

  async getDrugIntakePatterns() {
    const endpoint = "/api/v1/static/drug-intake-patterns";
    const url = new URL(`${this.baseUrl}${endpoint}`);
    return await this.getWithAuth<DrugIntakePatternResponse>(url);
  }

  async updateVitals(
    visitId: string | number,
    id: string | number,
    data: Record<string, any>
  ) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/vitals/${id}`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return parseJsonResponse<void>(response);
  }

  async updateAllergies(visitId: string | number, data: Record<string, any>) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/allergies`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return parseJsonResponse<void>(response);
  }

  async updateComplaints(visitId: string | number, data: Record<string, any>) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/complaints`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return parseJsonResponse<void>(response);
  }

  async submitPrescription(
    visitId: string | number,
    data: Record<string, any>
  ) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/prescription`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    return parseJsonResponse<void>(response);
  }

  async startCall(visitId: string | number) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/start-call`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return this.getWithAuth<StartCallResponse>(url);
  }

  /**
   * Ends an ongoing call for the specified visit.
   *
   * WARNING: This method has a 3-second timeout. If it fails with TimeoutError,
   * it likely means the request never reached the server due to network issues.
   * DO NOT assume the call has ended on the server side in case of timeout.
   *
   * @param visitId - The ID of the visit to end the call for
   * @param reason - Optional reason for ending the call
   * @returns Promise that resolves when the call is successfully ended on the server
   * @throws {TimeoutError} If the request takes longer than 3 seconds (likely network issues)
   * @throws {ApiError} If the server returns an error response
   *
   * @example
   * ```ts
   * try {
   *   await api.endCall(visitId, "noAnswer");
   *   // Only update UI state here - call was successfully ended
   * } catch (error) {
   *   if (error instanceof errors.TimeoutError) {
   *     // Network issue - request likely never reached server
   *     // Show error to user, do NOT update call state
   *   }
   * }
   * ```
   */
  async endCall(
    visitId: string | number,
    reason?:
      | "noAnswer"
      | "abandoned"
      | "streamNotConnected"
      | "failedToDisconnect"
  ) {
    const endpoint = `/api/v2/doctor/visits/${visitId}/end-call`;
    const url = new URL(`${this.baseUrl}${endpoint}`);

    return withTimeout(
      async (signal) => {
        const response = await fetch(url.toString(), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.token}`,
            "Content-Type": "application/json",
            "Keep-Alive": "true",
          },
          body: JSON.stringify({ reason }),
          signal,
        });

        return parseJsonResponse<void>(response);
      },
      3000 // 3 second timeout
    );
  }
}

function assertSupportedPlatform(
  platform: string
): asserts platform is keyof SupportedAppVersionsResponse {
  if (!["ios", "android"].includes(platform)) {
    throw new Error("Unsupported platform");
  }
}
