import {
  formatServerError,
  formatGraphQLError,
  dispatchMutationReq,
  dispatchMutationResp,
  dispatchMutationErr,
  parseData,
  pageInfo,
  decodeId,
} from "@openimis/fe-core";
import _ from "lodash";
import { REQUEST, SUCCESS, ERROR, CLEAR, SET } from "./util/action-type";

export const ACTION_TYPE = {
  MUTATION: "INDIVIDUAL_MUTATION",
  SEARCH_INDIVIDUALS: "INDIVIDUAL_INDIVIDUALS",
  SEARCH_NONCONSENTED_HOUSEHOLDS: "INDIVIDUAL_NONCONSENTED_HOUSEHOLDS",
  EXPORT_NONCONSENTED_HOUSEHOLDS: "INDIVIDUAL_EXPORT_NONCONSENTED_HOUSEHOLDS",
  SEARCH_GROUP_INDIVIDUALS: "GROUP_INDIVIDUAL_GROUP_INDIVIDUALS",
  SEARCH_GROUPS: "GROUP_GROUPS",
  SEARCH_HOUSEHOLD_BY_CODE: "INDIVIDUAL_SEARCH_HOUSEHOLD_BY_CODE",
  GET_INDIVIDUAL: "INDIVIDUAL_INDIVIDUAL",
  GET_GROUP: "GROUP_GROUP",
  DELETE_INDIVIDUAL: "INDIVIDUAL_DELETE_INDIVIDUAL",
  UNDO_DELETE_INDIVIDUAL: "INDIVIDUAL_UNDO_DELETE_INDIVIDUAL",
  DELETE_GROUP_INDIVIDUAL: "GROUP_INDIVIDUAL_DELETE_GROUP_INDIVIDUAL",
  DELETE_GROUP: "GROUP_DELETE_GROUP",
  UPDATE_INDIVIDUAL: "INDIVIDUAL_UPDATE_INDIVIDUAL",
  UPDATE_GROUP_INDIVIDUAL: "GROUP_INDIVIDUAL_UPDATE_GROUP_INDIVIDUAL",
  CREATE_GROUP_INDIVIDUAL: "GROUP_INDIVIDUAL_CREATE_GROUP_INDIVIDUAL",
  UPDATE_GROUP: "GROUP_UPDATE_GROUP",
  CREATE_GROUP: "CREATE_GROUP",
  CREATE_GROUP_AND_MOVE_INDIVIDUAL: "CREATE_GROUP_AND_MOVE_INDIVIDUAL",
  GROUP_EXPORT: "GROUP_EXPORT",
  INDIVIDUAL_EXPORT: "INDIVIDUAL_EXPORT",
  GROUP_INDIVIDUAL_EXPORT: "GROUP_INDIVIDUAL_EXPORT",
  SEARCH_INDIVIDUAL_HISTORY: "SEARCH_INDIVIDUAL_HISTORY",
  SEARCH_GROUP_HISTORY: "SEARCH_GROUP_HISTORY",
  SET_GROUP_INDIVIDUAL: "SET_GROUP_INDIVIDUAL",
  GET_WORKFLOWS: "GET_WORKFLOWS",
  ENROLLMENT_SUMMARY: "ENROLLMENT_SUMMARY",
  CONFIRM_ENROLLMENT: "CONFIRM_ENROLLMENT",
  GET_INDIVIDUAL_UPLOAD_HISTORY: "GET_INDIVIDUAL_UPLOAD_HISTORY",
  SEARCH_GROUP_INDIVIDUAL_HISTORY: "SEARCH_GROUP_INDIVIDUAL_HISTORY",
  ENROLLMENT_GROUP_SUMMARY: "ENROLLMENT_GROUP_SUMMARY",
  CONFIRM_GROUP_ENROLLMENT: "CONFIRM_GROUP_ENROLLMENT",
  GET_PENDING_GROUPS_UPLOAD: "GET_PENDING_GROUPS_UPLOAD",
  RESOLVE_TASK: "TASK_MANAGEMENT_RESOLVE_TASK",
  API_ETL_SERVICES: "API_ETL_SERVICES",
  PULLED_QUESTIONNAIRES: "PULLED_QUESTIONNAIRES",
  AVAILABLE_QUESTIONNAIRES: "AVAILABLE_QUESTIONNAIRES",
  PULL_API_DATA: "PULL_API_DATA",
  PULL_API_DATA_PAA: "PULL_API_DATA_PAA",
  PULL_API_DATA_LEGACY: "PULL_API_DATA_LEGACY",
  FETCH_ACTIVE_MUTATIONS: "FETCH_ACTIVE_MUTATIONS",
  PMT_HOUSEHOLDS: "PMT_HOUSEHOLDS",
  RERUN_PMT: "RERUN_PMT",
  ADJUST_PMT_CUTOFF: "ADJUST_PMT_CUTOFF",
  PMT_AUDIT_SUMMARY: "PMT_AUDIT_SUMMARY",
  SEARCH_PMT_RUN_HISTORY: "SEARCH_PMT_RUN_HISTORY",
  PMT_ENROLLMENT_LIST: "PMT_ENROLLMENT_LIST",
  PMT_RUN_PROGRESS: "PMT_RUN_PROGRESS",
  PMT_CUTOFF_FOR_TARGET: "PMT_CUTOFF_FOR_TARGET",
  PMT_CUTOFF_PAA_PREVIEW: "PMT_CUTOFF_PAA_PREVIEW",
  PMT_CUTOFF_PAA_PREVIEW_EXPORT: "PMT_CUTOFF_PAA_PREVIEW_EXPORT",
  PMT_GLOBAL_FORMULA: "PMT_GLOBAL_FORMULA",
  UPDATE_PMT_GLOBAL_FORMULA: "UPDATE_PMT_GLOBAL_FORMULA",
  FETCH_ELIGIBLE_HOUSEHOLDS: "FETCH_ELIGIBLE_HOUSEHOLDS",
  FETCH_ELIGIBLE_MEMBERS: "FETCH_ELIGIBLE_MEMBERS",
  SEARCH_TARGETING_FORMS: "INDIVIDUAL_SEARCH_TARGETING_FORMS",
  FETCH_IMPORT_CHECKS: "INDIVIDUAL_FETCH_IMPORT_CHECKS",
  SEARCH_IMPORT_CHECK_RECORDS: "INDIVIDUAL_SEARCH_IMPORT_CHECK_RECORDS",
  SURVEY_DASHBOARD: "API_ETL_SURVEY_DASHBOARD",
  SURVEY_INTERVIEWS: "API_ETL_SURVEY_INTERVIEWS",
  REFRESH_SURVEY_DASHBOARD: "API_ETL_REFRESH_SURVEY_DASHBOARD",
};

function reducer(
  state = {
    submittingLegacyEtl: false,
    legacyEtlMutation: null,
    submittingPaaEtl: false,
    paaEtlMutation: null,
    mutation: {},
    fetchingIndividuals: false,
    errorIndividuals: null,
    fetchedIndividuals: false,
    individuals: [],
    individualsPageInfo: {},
    individualsTotalCount: 0,
    fetchingGroupIndividuals: false,
    errorGroupIndividuals: null,
    fetchedGroupIndividuals: false,
    groupIndividuals: [],
    groupIndividualsPageInfo: {},
    groupIndividualsTotalCount: 0,
    fetchingIndividual: false,
    errorIndividual: null,
    fetchedIndividual: false,
    individual: null,
    fetchingGroups: false,
    errorGroups: null,
    fetchedGroups: false,
    groups: [],
    groupsPageInfo: {},
    groupsTotalCount: 0,
    fetchingGroup: false,
    errorGroup: null,
    fetchedGroup: false,
    group: null,
    fetchingGroupsExport: true,
    fetchedGroupsExport: false,
    groupsExport: null,
    groupsExportPageInfo: {},
    errorGroupsExport: null,
    fetchingIndividualsExport: true,
    fetchedIndividualsExport: false,
    individualsExport: null,
    individualsExportPageInfo: {},
    errorIndividualsExport: null,
    fetchingGroupIndividualsExport: true,
    fetchedGroupIndividualsExport: false,
    groupIndividualsExport: null,
    groupIndividualsExportPageInfo: {},
    errorGroupIndividualsExport: null,
    fetchingIndividualHistory: false,
    errorIndividualHistory: null,
    fetchedIndividualHistory: false,
    individualHistory: [],
    individualHistoryPageInfo: {},
    individualHistoryTotalCount: 0,
    fetchingGroupHistory: false,
    errorGroupHistory: null,
    fetchedGroupHistory: false,
    groupHistory: [],
    groupHistoryPageInfo: {},
    groupHistoryTotalCount: 0,
    fetchingWorkflows: true,
    fetchedWorkflows: false,
    workflows: [],
    workflowsPageInfo: {},
    workflowsGroupBeneficiaries: null,
    errorWorkflows: null,
    enrollmentSummary: [],
    enrollmentSummaryError: null,
    fetchingEnrollmentSummary: true,
    fetchedEnrollmentSummary: false,

    fetchingIndividualDataUploadHistory: true,
    fetchedIndividualDataUploadHistory: false,
    individualDataUploadHistory: [],
    individualDataUploadHistoryPageInfo: {},
    errorIndividualDataUploadHistory: null,

    nonConsentedHouseholds: [],
    nonConsentedHouseholdsPageInfo: {},
    nonConsentedHouseholdsTotalCount: 0,
    fetchingNonConsentedHouseholds: false,
    fetchedNonConsentedHouseholds: false,
    errorNonConsentedHouseholds: null,


    fetchingGroupIndividualHistory: false,
    errorGroupIndividualHistory: null,
    fetchedGroupIndividualHistory: false,
    groupIndividualHistory: [],
    groupIndividualHistoryPageInfo: {},
    groupIndividualHistoryTotalCount: 0,

    enrollmentGroupSummary: [],
    enrollmentGroupSummaryError: null,
    fetchingEnrollmentGroupSummary: true,
    fetchedEnrollmentGroupSummary: false,

    pendingGroups: [],
    fetchingPendingGroups: true,
    fetchedPendingGroups: false,
    errorPendingGroups: null,
    pendingGroupsPageInfo: {},

    fetchingApiEtlServices: false,
    fetchedApiEtlServices: false,
    apiEtlServices: [],
    errorApiEtlServices: null,

    fetchingPulledQ: false,
    fetchedPulledQ: false,
    pulledQ: [],
    pulledQPageInfo: null,
    pulledQTotalCount: 0,
    errorPulledQ: null,

    availableQuestionnaires: [],
    fetchingQuestionnaires: false,
    fetchedQuestionnaires: false,
    errorQuestionnaires: null,

    fetchingMutations: false,
    mutations: [],

    // PMT State
    fetchingPmtHouseholds: false,
    fetchedPmtHouseholds: false,
    pmtHouseholds: [],
    pmtHouseholdsPageInfo: {},
    pmtHouseholdsTotalCount: 0,
    errorPmtHouseholds: null,

    submittingPmtRerun: false,
    pmtRerunMutation: null,
    errorPmtRerun: null,
    submittingPmtCutoffAdjustment: false,
    pmtCutoffAdjustmentMutation: null,
    errorPmtCutoffAdjustment: null,

    // PMT Run Progress State
    fetchingPmtRunProgress: false,
    fetchedPmtRunProgress: false,
    pmtRunProgress: null,
    errorPmtRunProgress: null,

    // PMT Global Formula State (maker-checker)
    fetchingPmtGlobalFormula: false,
    fetchedPmtGlobalFormula: false,
    pmtGlobalFormula: null,
    errorPmtGlobalFormula: null,
    submittingPmtFormulaUpdate: false,
    pmtFormulaUpdateMutation: null,
    errorPmtFormulaUpdate: null,

    // PMT Audit Summary State
    fetchingPmtAuditSummary: false,
    fetchedPmtAuditSummary: false,
    pmtAuditSummary: [],
    pmtAuditSummaryPageInfo: {},
    pmtAuditSummaryTotalCount: 0,
    errorPmtAuditSummary: null,
    fetchingPmtRunHistory: false,
    fetchedPmtRunHistory: false,
    pmtRunHistory: [],
    pmtRunHistoryPageInfo: {},
    pmtRunHistoryTotalCount: 0,
    errorPmtRunHistory: null,

    // PMT Enrollment List State
    fetchingPmtEnrollmentList: false,
    fetchedPmtEnrollmentList: false,
    pmtEnrollmentList: [],
    pmtEnrollmentListPageInfo: {},
    pmtEnrollmentListTotalCount: 0,
    errorPmtEnrollmentList: null,
    
    //Eligible Households
    fetchingEligibleHouseholds: false,
    fetchedEligibleHouseholds: false,
    errorEligibleHouseholds: null,
    eligibleHouseholds: [],
    eligibleHouseholdsPageInfo: {},
    eligibleHouseholdsTotalCount: 0,
    //Eligible Members
    fetchingEligibleMembers: false,
    fetchedEligibleMembers: false,
    errorEligibleMembers: null,
    eligibleMembers: [],
    eligibleMembersPageInfo: {},
    eligibleMembersTotalCount: 0,

    fetchingImportChecks: false,
    errorImportChecks: null,
    importChecks: [],
    fetchingImportCheckRecords: false,
    fetchedImportCheckRecords: false,
    errorImportCheckRecords: null,
    importCheckRecords: [],
    importCheckRecordsPageInfo: {},
    importCheckRecordsTotalCount: 0,
    fetchingTargetingForms: false,
    fetchedTargetingForms: false,
    errorTargetingForms: null,
    targetingForms: [],
    targetingFormsPageInfo: {},
    targetingFormsTotalCount: 0,

    // Survey Monitoring Dashboard
    fetchingSurveyDashboard: false,
    fetchedSurveyDashboard: false,
    surveyDashboard: null,
    errorSurveyDashboard: null,
    fetchingSurveyInterviews: false,
    fetchedSurveyInterviews: false,
    surveyInterviews: [],
    errorSurveyInterviews: null,
    refreshingSurveyDashboard: false,
    surveyDashboardRefreshResult: null,
    errorSurveyDashboardRefresh: null,
  },
  action
) {
  switch (action.type) {
    case REQUEST(ACTION_TYPE.SEARCH_INDIVIDUALS):
      return {
        ...state,
        fetchingIndividuals: true,
        fetchedIndividuals: false,
        individuals: [],
        individualsPageInfo: {},
        individualsTotalCount: 0,
        errorIndividuals: null,
      };
    case REQUEST(ACTION_TYPE.SEARCH_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingIndividualHistory: true,
        fetchedIndividualHistory: false,
        individualHistory: [],
        individualHistoryPageInfo: {},
        individualHistoryTotalCount: 0,
        errorIndividualHistory: null,
      };
    case REQUEST(ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS):
      return {
        ...state,
        fetchingGroupIndividuals: true,
        fetchedGroupIndividuals: false,
        groupIndividuals: [],
        groupIndividualsPageInfo: {},
        groupIndividualsTotalCount: 0,
        errorGroupIndividuals: null,
      };
    case REQUEST(ACTION_TYPE.SEARCH_GROUPS):
      return {
        ...state,
        fetchingGroups: true,
        fetchedGroups: false,
        groups: [],
        groupsPageInfo: {},
        groupsTotalCount: 0,
        errorGroups: null,
      };
    case REQUEST(ACTION_TYPE.GET_INDIVIDUAL):
      return {
        ...state,
        fetchingIndividual: true,
        fetchedIndividual: false,
        individual: null,
        errorIndividual: null,
      };
    case REQUEST(ACTION_TYPE.GET_GROUP):
      return {
        ...state,
        fetchingGroup: true,
        fetchedGroup: false,
        group: null,
        errorGroup: null,
      };
    case REQUEST(ACTION_TYPE.SEARCH_GROUP_HISTORY):
      return {
        ...state,
        fetchingGroupHistory: true,
        fetchedGroupHistory: false,
        groupHistory: [],
        groupHistoryPageInfo: {},
        groupHistoryTotalCount: 0,
        errorGroupHistory: null,
      };
    case REQUEST(ACTION_TYPE.GET_PENDING_GROUPS_UPLOAD):
      return {
        ...state,
        pendingGroups: [],
        fetchingPendingGroups: true,
        fetchedPendingGroups: false,
        errorPendingGroups: null,
      };
    case SUCCESS(ACTION_TYPE.GET_PENDING_GROUPS_UPLOAD):
      return {
        ...state,
        pendingGroups: parseData(action.payload.data.groupDataSource)?.map(
          (i) => ({
            ...i,
            id: decodeId(i.id),
          })
        ),
        pendingGroupsPageInfo: pageInfo(action.payload.data.groupDataSource),
        fetchingPendingGroups: false,
        fetchedPendingGroups: true,
        errorPendingGroups: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.SEARCH_INDIVIDUALS):
      return {
        ...state,
        fetchingIndividuals: false,
        fetchedIndividuals: true,
        individuals: parseData(action.payload.data.individual)?.map(
          (individual) => ({
            ...individual,
            id: decodeId(individual.id),
          })
        ),
        individualsPageInfo: pageInfo(action.payload.data.individual),
        individualsTotalCount: action.payload.data.individual
          ? action.payload.data.individual.totalCount
          : null,
        errorIndividuals: formatGraphQLError(action.payload),
      };
    case REQUEST(ACTION_TYPE.SEARCH_NONCONSENTED_HOUSEHOLDS):
      return {
        ...state,
        fetchingNonConsentedHouseholds: true,
        fetchedNonConsentedHouseholds: false,
        nonConsentedHouseholds: [],
        nonConsentedHouseholdsPageInfo: {},
        nonConsentedHouseholdsTotalCount: 0,
        errorNonConsentedHouseholds: null,
      };

    case SUCCESS(ACTION_TYPE.SEARCH_NONCONSENTED_HOUSEHOLDS):
      return {
        ...state,
        fetchingNonConsentedHouseholds: false,
        fetchedNonConsentedHouseholds: true,
        nonConsentedHouseholds: parseData(action.payload.data.individual)?.map((i) => ({
          ...i,
          id: decodeId(i.id),
        })),
        nonConsentedHouseholdsPageInfo: pageInfo(action.payload.data.individual),
        nonConsentedHouseholdsTotalCount: action.payload.data.individual
          ? action.payload.data.individual.totalCount
          : 0,
        errorNonConsentedHouseholds: formatGraphQLError(action.payload),
      };

    case ERROR(ACTION_TYPE.SEARCH_NONCONSENTED_HOUSEHOLDS):
      return {
        ...state,
        fetchingNonConsentedHouseholds: false,
        errorNonConsentedHouseholds: formatServerError(action.payload),
      };

    case REQUEST(ACTION_TYPE.FETCH_ELIGIBLE_HOUSEHOLDS):
      return {
        ...state,
        fetchingEligibleHouseholds: true,
        fetchedEligibleHouseholds: false,
        errorEligibleHouseholds: null,
      };
    case SUCCESS(ACTION_TYPE.FETCH_ELIGIBLE_HOUSEHOLDS):
      return {
        ...state,
        fetchingEligibleHouseholds: false,
        fetchedEligibleHouseholds: true,
        errorEligibleHouseholds: null,
        eligibleHouseholds: parseData(action.payload.data.group).map((g) => ({
          ...g,
          id: decodeId(g.id),
        })),
        eligibleHouseholdsPageInfo: pageInfo(action.payload.data.group),
        eligibleHouseholdsTotalCount: action.payload.data.group?.totalCount ?? 0,
      };
    case ERROR(ACTION_TYPE.FETCH_ELIGIBLE_HOUSEHOLDS):
      return {
        ...state,
        fetchingEligibleHouseholds: false,
        fetchedEligibleHouseholds: true,
        errorEligibleHouseholds: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.FETCH_IMPORT_CHECKS):
      return { ...state, fetchingImportChecks: true, errorImportChecks: null };
    case SUCCESS(ACTION_TYPE.FETCH_IMPORT_CHECKS):
      return {
        ...state,
        fetchingImportChecks: false,
        errorImportChecks: formatGraphQLError(action.payload),
        importChecks: action.payload.data?.importChecks ?? [],
      };
    case ERROR(ACTION_TYPE.FETCH_IMPORT_CHECKS):
      return { ...state, fetchingImportChecks: false, errorImportChecks: formatServerError(action.payload) };
    case REQUEST(ACTION_TYPE.SEARCH_IMPORT_CHECK_RECORDS):
      return {
        ...state,
        fetchingImportCheckRecords: true,
        fetchedImportCheckRecords: false,
        errorImportCheckRecords: null,
      };
    case SUCCESS(ACTION_TYPE.SEARCH_IMPORT_CHECK_RECORDS):
      return {
        ...state,
        fetchingImportCheckRecords: false,
        fetchedImportCheckRecords: true,
        errorImportCheckRecords: formatGraphQLError(action.payload),
        importCheckRecords: action.payload.data?.importCheckRecords?.edges?.map(({ node }) => node) ?? [],
        importCheckRecordsPageInfo: pageInfo(action.payload.data?.importCheckRecords),
        importCheckRecordsTotalCount: action.payload.data?.importCheckRecords?.totalCount ?? 0,
      };
    case ERROR(ACTION_TYPE.SEARCH_IMPORT_CHECK_RECORDS):
      return {
        ...state,
        fetchingImportCheckRecords: false,
        fetchedImportCheckRecords: true,
        errorImportCheckRecords: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.SEARCH_TARGETING_FORMS):
      return {
        ...state,
        fetchingTargetingForms: true,
        fetchedTargetingForms: false,
        errorTargetingForms: null,
      };
    case SUCCESS(ACTION_TYPE.SEARCH_TARGETING_FORMS):
      return {
        ...state,
        fetchingTargetingForms: false,
        fetchedTargetingForms: true,
        errorTargetingForms: formatGraphQLError(action.payload),
        targetingForms: parseData(action.payload.data?.targetingForm),
        targetingFormsPageInfo: pageInfo(action.payload.data?.targetingForm),
        targetingFormsTotalCount: action.payload.data?.targetingForm?.totalCount ?? 0,
      };
    case ERROR(ACTION_TYPE.SEARCH_TARGETING_FORMS):
      return {
        ...state,
        fetchingTargetingForms: false,
        fetchedTargetingForms: true,
        errorTargetingForms: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.FETCH_ELIGIBLE_MEMBERS):
      return {
        ...state,
        fetchingEligibleMembers: true,
        fetchedEligibleMembers: false,
        errorEligibleMembers: null,
      };
    case SUCCESS(ACTION_TYPE.FETCH_ELIGIBLE_MEMBERS):
      return {
        ...state,
        fetchingEligibleMembers: false,
        fetchedEligibleMembers: true,
        errorEligibleMembers: null,
        eligibleMembers: parseData(action.payload.data.individual).map((i) => ({
          ...i,
          id: decodeId(i.id),
        })),
        eligibleMembersPageInfo: pageInfo(action.payload.data.individual),
        eligibleMembersTotalCount: action.payload.data.individual?.totalCount ?? 0,
      };
    case ERROR(ACTION_TYPE.FETCH_ELIGIBLE_MEMBERS):
      return {
        ...state,
        fetchingEligibleMembers: false,
        fetchedEligibleMembers: true,
        errorEligibleMembers: formatServerError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.SEARCH_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingIndividualHistory: false,
        fetchedIndividualHistory: true,
        individualHistory: parseData(
          action.payload.data.individualHistory
        )?.map((individualHistory) => ({
          ...individualHistory,
          id: decodeId(individualHistory.id),
        })),
        individualHistoryPageInfo: pageInfo(
          action.payload.data.individualHistory
        ),
        individualHistoryTotalCount: action.payload.data.individualHistory
          ? action.payload.data.individualHistory.totalCount
          : null,
        errorIndividualHistory: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS):
      return {
        ...state,
        fetchingGroupIndividuals: false,
        fetchedGroupIndividuals: true,
        groupIndividuals: parseData(action.payload.data.groupIndividual)?.map(
          (groupIndividual) => {
            const response = {
              ...groupIndividual,
              id: decodeId(groupIndividual.id),
            };
            if (response?.individual?.id) {
              response.individual = {
                ...response.individual,
                id: decodeId(response.individual.id),
              };
            }
            if (response?.group?.id) {
              response.group = {
                ...response.group,
                id: decodeId(response.group.id),
              };
            }
            return response;
          }
        ),
        groupIndividualsPageInfo: pageInfo(action.payload.data.groupIndividual),
        groupIndividualsTotalCount: action.payload.data.groupIndividual
          ? action.payload.data.groupIndividual.totalCount
          : null,
        errorGroupIndividuals: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.SEARCH_GROUPS):
      return {
        ...state,
        fetchingGroups: false,
        fetchedGroups: true,
        groups: parseData(action.payload.data.group)?.map((group) => ({
          ...group,
          id: decodeId(group.id),
        })),
        groupsPageInfo: pageInfo(action.payload.data.group),
        groupsTotalCount: action.payload.data.group
          ? action.payload.data.group.totalCount
          : null,
        errorGroups: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.SEARCH_GROUP_HISTORY):
      return {
        ...state,
        fetchingGroupHistory: false,
        fetchedGroupHistory: true,
        groupHistory: parseData(action.payload.data.groupHistory)?.map(
          (groupHistory) => ({
            ...groupHistory,
            id: decodeId(groupHistory.id),
          })
        ),
        groupHistoryPageInfo: pageInfo(action.payload.data.groupHistory),
        groupHistoryTotalCount: action.payload.data.groupHistory
          ? action.payload.data.groupHistory.totalCount
          : null,
        errorGroupHistory: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.GET_INDIVIDUAL):
      return {
        ...state,
        fetchingIndividual: false,
        fetchedIndividual: true,
        individual: parseData(action.payload.data.individual).map(
          (individual) => ({
            ...individual,
            id: decodeId(individual.id),
          })
        )?.[0],
        errorIndividual: null,
      };
    case SUCCESS(ACTION_TYPE.GET_GROUP):
      return {
        ...state,
        fetchingGroup: false,
        fetchedGroup: true,
        group: parseData(action.payload.data.group).map((group) => ({
          ...group,
          id: decodeId(group.id),
        }))?.[0],
        errorGroup: null,
      };
    case ERROR(ACTION_TYPE.SEARCH_INDIVIDUALS):
      return {
        ...state,
        fetchingIndividuals: false,
        errorIndividuals: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.GET_PENDING_GROUPS_UPLOAD):
      return {
        ...state,
        fetchingPendingGroups: false,
        errorFieldsFromBfSchema: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingIndividualHistory: false,
        errorIndividualHistory: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS):
      return {
        ...state,
        fetchingGroupIndividuals: false,
        errorGroupIndividuals: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_GROUPS):
      return {
        ...state,
        fetchingGroups: false,
        errorGroups: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_GROUP_HISTORY):
      return {
        ...state,
        fetchingGroupHistory: false,
        errorGroupHistory: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.GET_INDIVIDUAL):
      return {
        ...state,
        fetchingIndividual: false,
        errorIndividual: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.GET_GROUP):
      return {
        ...state,
        fetchingGroup: false,
        errorGroup: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.GROUP_EXPORT):
      return {
        ...state,
        fetchingGroupExport: true,
        fetchedGroupExport: false,
        groupExport: null,
        groupExportPageInfo: {},
        errorGroupExport: null,
      };
    case SUCCESS(ACTION_TYPE.GROUP_EXPORT):
      return {
        ...state,
        fetchingGroupExport: false,
        fetchedGroupExport: true,
        groupExport: action.payload.data.groupExport,
        groupExportPageInfo: pageInfo(action.payload.data.groupExportPageInfo),
        errorGroupExport: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.GROUP_EXPORT):
      return {
        ...state,
        fetchingGroupExport: false,
        errorGroupExport: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingIndividualExport: true,
        fetchedIndividualExport: false,
        individualExport: null,
        individualExportPageInfo: {},
        errorIndividualExport: null,
      };
    case REQUEST(ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingGroupIndividualExport: true,
        fetchedGroupIndividualExport: false,
        groupIndividualExport: null,
        groupIndividualExportPageInfo: {},
        errorGroupIndividualExport: null,
      };
    case SUCCESS(ACTION_TYPE.INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingIndividualsExport: false,
        fetchedIndividualsExport: true,
        individualExport: action.payload.data.individualExport,
        individualExportPageInfo: pageInfo(
          action.payload.data.individualExportPageInfo
        ),
        errorIndividualExport: formatGraphQLError(action.payload),
      };
    case SUCCESS(ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingGroupIndividualsExport: false,
        fetchedGroupIndividualsExport: true,
        groupIndividualExport: action.payload.data.groupIndividualExport,
        groupIndividualExportPageInfo: pageInfo(
          action.payload.data.groupIndividualExportPageInfo
        ),
        errorGroupIndividualExport: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingIndividualExport: false,
        errorIndividualExport: formatServerError(action.payload),
      };
    case ERROR(ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingGroupIndividualExport: false,
        errorGroupIndividualExport: formatServerError(action.payload),
      };
    case CLEAR(ACTION_TYPE.GET_GROUP):
      return {
        ...state,
        fetchingGroup: false,
        fetchedGroup: false,
        group: null,
        errorGroup: null,
      };
    case CLEAR(ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS):
      return {
        ...state,
        fetchingGroupIndividuals: false,
        fetchedGroupIndividuals: false,
        groupIndividuals: [],
        groupIndividualsPageInfo: {},
        groupIndividualsTotalCount: 0,
        errorGroupIndividuals: null,
      };
    case CLEAR(ACTION_TYPE.GROUP_EXPORT):
      return {
        ...state,
        fetchingGroupExport: false,
        fetchedGroupExport: false,
        groupExport: null,
        groupExportPageInfo: {},
        errorGroupExport: null,
      };
    case CLEAR(ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingGroupIndividualExport: false,
        fetchedGroupIndividualExport: false,
        groupIndividualExport: null,
        groupIndividualExportPageInfo: {},
        errorGroupIndividualExport: null,
      };
    case CLEAR(ACTION_TYPE.INDIVIDUAL_EXPORT):
      return {
        ...state,
        fetchingIndividualExport: false,
        fetchedIndividualExport: false,
        individualExport: null,
        individualExportPageInfo: {},
        errorIndividualExport: null,
      };
    case SET(ACTION_TYPE.SET_GROUP_INDIVIDUAL):
      return {
        ...state,
        fetchingGroupIndividuals: false,
        fetchedGroupIndividuals: false,
        groupIndividuals: [action?.payload],
        groupIndividualsPageInfo: {},
        groupIndividualsTotalCount: 1,
        errorGroupIndividuals: null,
      };
    case REQUEST(ACTION_TYPE.GET_WORKFLOWS):
      return {
        ...state,
        fetchingWorkflows: true,
        fetchedWorkflows: false,
        workflows: [],
        workflowsPageInfo: {},
        errorWorkflows: null,
      };
    case SUCCESS(ACTION_TYPE.GET_WORKFLOWS):
      return {
        ...state,
        fetchingWorkflows: false,
        fetchedWorkflows: true,
        workflows: action.payload.data.workflow || [],
        workflowsPageInfo: pageInfo(action.payload.data.benefitPlan),
        errorWorkflows: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.GET_WORKFLOWS):
      return {
        ...state,
        fetchingWorkflows: false,
        errorWorkflows: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.ENROLLMENT_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentSummary: true,
        fetchedEnrollmentSummary: false,
        enrollmentSummary: {},
        enrollmentSummaryError: null,
      };
    case SUCCESS(ACTION_TYPE.ENROLLMENT_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentSummary: false,
        fetchedEnrollmentSummary: true,
        enrollmentSummary: action.payload.data.individualEnrollmentSummary,
        enrollmentSummaryError: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.ENROLLMENT_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentSummary: false,
        enrollmentSummaryError: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.ENROLLMENT_GROUP_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentGroupSummary: true,
        fetchedEnrollmentGroupSummary: false,
        enrollmentGroupSummary: {},
        enrollmentGroupSummaryError: null,
      };
    case SUCCESS(ACTION_TYPE.ENROLLMENT_GROUP_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentGroupSummary: false,
        fetchedEnrollmentGroupSummary: true,
        enrollmentGroupSummary: action.payload.data.groupEnrollmentSummary,
        enrollmentGroupSummaryError: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.ENROLLMENT_GROUP_SUMMARY):
      return {
        ...state,
        fetchingEnrollmentGroupSummary: false,
        enrollmentGroupSummaryError: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.GET_INDIVIDUAL_UPLOAD_HISTORY):
      return {
        ...state,
        fetchingIndividualDataUploadHistory: true,
        fetchedIndividualDataUploadHistory: false,
        individualDataUploadHistory: [],
        individualDataUploadHistoryPageInfo: {},
        errorIndividualDataUploadHistory: null,
      };
    case SUCCESS(ACTION_TYPE.GET_INDIVIDUAL_UPLOAD_HISTORY):
      return {
        ...state,
        fetchingIndividualDataUploadHistory: false,
        fetchedIndividualDataUploadHistory: true,
        individualDataUploadHistory:
          parseData(action.payload.data.individualDataUploadHistory)?.map(
            (data) => ({
              ...data,
              id: decodeId(data.id),
              dataUpload: {
                ...data.dataUpload,
                error: JSON.parse(data.dataUpload.error),
              },
            })
          ) || [],
        individualDataUploadHistoryPageInfo: pageInfo(
          action.payload.data.individualDataUploadHistory
        ),
        errorIndividualDataUploadHistory: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.GET_INDIVIDUAL_UPLOAD_HISTORY):
      return {
        ...state,
        fetchingIndividualDataUploadHistory: false,
        errorIndividualDataUploadHistory: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.SEARCH_GROUP_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingGroupIndividualHistory: true,
        fetchedGroupIndividualHistory: false,
        groupIndividualHistory: null,
        groupIndividualHistoryPageInfo: {},
        groupIndividualHistoryTotalCount: 0,
        errorGroupIndividualHistory: null,
      };
    case SUCCESS(ACTION_TYPE.SEARCH_GROUP_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingGroupIndividualHistory: false,
        fetchedGroupIndividualHistory: true,
        // eslint-disable-next-line max-len
        groupIndividualHistory: parseData(
          action.payload.data.groupIndividualHistory
        )?.map((groupIndividualHistory) => ({
          ...groupIndividualHistory,
          id: decodeId(groupIndividualHistory.id),
        })),
        // eslint-disable-next-line max-len
        groupIndividualHistoryTotalCount: action.payload.data
          .groupIndividualHistory
          ? action.payload.data.groupIndividualHistory.totalCount
          : null,
        groupIndividualHistoryPageInfo: pageInfo(
          action.payload.data.groupIndividualHistoryPageInfo
        ),
        errorGroupIndividualHistory: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_GROUP_INDIVIDUAL_HISTORY):
      return {
        ...state,
        fetchingGroupIndividualHistory: false,
        errorGroupIndividualHistory: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.API_ETL_SERVICES):
      return {
        ...state,
        fetchingApiEtlServices: true,
        fetchedApiEtlServices: false,
        apiEtlServices: [],
        errorApiEtlServices: null,
      };
    case SUCCESS(ACTION_TYPE.API_ETL_SERVICES):
      return {
        ...state,
        fetchingApiEtlServices: false,
        fetchedApiEtlServices: true,
        apiEtlServices: action.payload.data.etlServicesByServiceName
          ? action.payload.data.etlServicesByServiceName.etlServices
          : [],
        errorApiEtlServices: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.API_ETL_SERVICES):
      return {
        ...state,
        fetchingApiEtlServices: false,
        errorApiEtlServices: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.PULLED_QUESTIONNAIRES):
      return {
        ...state,
        fetchingPulledQ: true,
        fetchedPulledQ: false,
        pulledQ: [],
        pulledQPageInfo: null,
        pulledQTotalCount: 0,
        errorPulledQ: null,
      };

    case SUCCESS(ACTION_TYPE.PULLED_QUESTIONNAIRES): {
      const conn =
        action.payload?.data?.pulledQuestionnaires ??
        action.payload?.data?.data?.pulledQuestionnaires ??
        null;

      const edges = conn?.edges || [];
      const rows = edges.map((e) => e.node);

      return {
        ...state,
        fetchingPulledQ: false,
        fetchedPulledQ: true,
        pulledQ: (rows || []).map((r) => ({
          ...r,
          // normalize if BE ever sends snake_case in older paths
          paaName: r.paaName ?? r.paa_name,
          numberOfHouseholds: r.numberOfHouseholds ?? r.number_of_households,
          numberOfMembers: r.numberOfMembers ?? r.number_of_members,
          datePulled: r.datePulled ?? r.date_pulled,
          errorMessage: r.errorMessage ?? r.error_message,
          status: r.status,
        })),
        pulledQPageInfo: conn?.pageInfo || null,
        pulledQTotalCount:
          typeof conn?.totalCount === "number" ? conn.totalCount : rows.length,
        errorPulledQ: formatGraphQLError(action.payload),
      };
    }

    case ERROR(ACTION_TYPE.PULLED_QUESTIONNAIRES):
      return {
        ...state,
        fetchingPulledQ: false,
        errorPulledQ: formatServerError(action.payload),
      };

    case REQUEST(ACTION_TYPE.FETCH_ACTIVE_MUTATIONS):
      return {
        ...state,
        fetchingMutations: true,
      };
    case SUCCESS(ACTION_TYPE.FETCH_ACTIVE_MUTATIONS): {
      const mutations = parseData(action.payload.data.mutationLogs);
      const MUTATION_RECEIVED_STATUS = 0;
      const activeMutations = mutations.filter(
        (mutation) => mutation.status === MUTATION_RECEIVED_STATUS
      );
      return {
        ...state,
        fetchingMutations: false,
        mutations: activeMutations,
      };
    }
    case ERROR(ACTION_TYPE.FETCH_ACTIVE_MUTATIONS):
      return {
        ...state,
        fetchingMutations: false,
      };
    case REQUEST(ACTION_TYPE.MUTATION):
      return dispatchMutationReq(state, action);
    case ERROR(ACTION_TYPE.MUTATION):
      return dispatchMutationErr(state, action);
    case SUCCESS(ACTION_TYPE.DELETE_INDIVIDUAL):
      return dispatchMutationResp(state, "deleteIndividual", action);
    case SUCCESS(ACTION_TYPE.UNDO_DELETE_INDIVIDUAL):
      return dispatchMutationResp(state, "undoDeleteIndividual", action);
    case SUCCESS(ACTION_TYPE.UPDATE_INDIVIDUAL):
      return dispatchMutationResp(state, "updateIndividual", action);
    case SUCCESS(ACTION_TYPE.DELETE_GROUP_INDIVIDUAL):
      return dispatchMutationResp(state, "removeIndividualFromGroup", action);
    case SUCCESS(ACTION_TYPE.UPDATE_GROUP_INDIVIDUAL):
      return dispatchMutationResp(state, "editIndividualInGroup", action);
    case SUCCESS(ACTION_TYPE.CREATE_GROUP_INDIVIDUAL):
      return dispatchMutationResp(state, "creteGroupIndividual", action);
    case SUCCESS(ACTION_TYPE.DELETE_GROUP):
      return dispatchMutationResp(state, "deleteGroup", action);
    case SUCCESS(ACTION_TYPE.UPDATE_GROUP):
      return dispatchMutationResp(state, "updateGroup", action);
    case SUCCESS(ACTION_TYPE.CREATE_GROUP):
      return dispatchMutationResp(state, "createGroup", action);
    case SUCCESS(ACTION_TYPE.CREATE_GROUP_AND_MOVE_INDIVIDUAL):
      return dispatchMutationResp(
        state,
        "createGroupAndMoveIndividual",
        action
      );
    case SUCCESS(ACTION_TYPE.RESOLVE_TASK):
      return dispatchMutationResp(state, "resolveTask", action);
    case SUCCESS(ACTION_TYPE.PULL_API_DATA):
      return dispatchMutationResp(state, "etlServiceMutation", action);

    // ----- Legacy ETL -----
    case REQUEST(ACTION_TYPE.PULL_API_DATA_LEGACY):
      return {
        ...dispatchMutationReq(state, action),
        submittingLegacyEtl: true,
        legacyEtlMutation: null,
      };

    case ERROR(ACTION_TYPE.PULL_API_DATA_LEGACY):
      return {
        ...state,
        submittingLegacyEtl: false,
        legacyEtlMutation: { error: action.payload || action.error || action },
      };

    case SUCCESS(ACTION_TYPE.PULL_API_DATA_LEGACY): {
      const next = dispatchMutationResp(state, "etlServiceMutation", action);
      return {
        ...next,
        submittingLegacyEtl: false,
        legacyEtlMutation: next.mutation,
      };
    }

    // ============================================================
    // Available Questionnaires (PAA-filtered)
    // ============================================================

    case REQUEST(ACTION_TYPE.AVAILABLE_QUESTIONNAIRES):
      return {
        ...state,
        fetchingQuestionnaires: true,
        fetchedQuestionnaires: false,
        errorQuestionnaires: null,
      };

    case SUCCESS(ACTION_TYPE.AVAILABLE_QUESTIONNAIRES):
      return {
        ...state,
        fetchingQuestionnaires: false,
        fetchedQuestionnaires: true,
        availableQuestionnaires: action.payload?.data?.availableQuestionnaires || [],
        errorQuestionnaires: null,
      };

    case ERROR(ACTION_TYPE.AVAILABLE_QUESTIONNAIRES):
      return {
        ...state,
        fetchingQuestionnaires: false,
        fetchedQuestionnaires: true,
        availableQuestionnaires: [],
        errorQuestionnaires: action.payload,
      };
    case REQUEST(ACTION_TYPE.PULL_API_DATA_PAA):
      return {
        ...dispatchMutationReq(state, action),
        submittingPaaEtl: true,
        paaEtlMutation: null,
      };

    case ERROR(ACTION_TYPE.PULL_API_DATA_PAA):
      return {
        ...state,
        submittingPaaEtl: false,
        paaEtlMutation: { error: action.payload || action.error || action },
      };

    case SUCCESS(ACTION_TYPE.PULL_API_DATA_PAA): {
      const next = dispatchMutationResp(state, "paaBasedEtl", action);
      return {
        ...next,
        submittingPaaEtl: false,
        paaEtlMutation: next.mutation,
      };
    }

    // ============================================================
    // PMT Cases
    // ============================================================

    case REQUEST(ACTION_TYPE.PMT_HOUSEHOLDS):
      return {
        ...state,
        fetchingPmtHouseholds: true,
        fetchedPmtHouseholds: false,
        pmtHouseholds: [],
        pmtHouseholdsPageInfo: {},
        pmtHouseholdsTotalCount: 0,
        errorPmtHouseholds: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_HOUSEHOLDS): {
      const data = action.payload?.data?.pmtHouseholds || {};
      return {
        ...state,
        fetchingPmtHouseholds: false,
        fetchedPmtHouseholds: true,
        pmtHouseholds: data.households || [],
        pmtHouseholdsPageInfo: {
          hasNext: data.hasNext,
          hasPrevious: data.hasPrevious,
          offset: data.offset,
          limit: data.limit,
        },
        pmtHouseholdsTotalCount: data.totalCount || 0,
        errorPmtHouseholds: null,
      };
    }

    case ERROR(ACTION_TYPE.PMT_HOUSEHOLDS):
      return {
        ...state,
        fetchingPmtHouseholds: false,
        errorPmtHouseholds: action.payload || action.error || action,
      };

    case CLEAR(ACTION_TYPE.PMT_HOUSEHOLDS):
      return {
        ...state,
        pmtHouseholds: [],
        pmtHouseholdsPageInfo: {},
        pmtHouseholdsTotalCount: 0,
        errorPmtHouseholds: null,
      };

    case REQUEST(ACTION_TYPE.RERUN_PMT):
      return {
        ...state,
        submittingPmtRerun: true,
        pmtRerunMutation: null,
        errorPmtRerun: null,
      };

    case SUCCESS(ACTION_TYPE.RERUN_PMT): {
      const next = dispatchMutationResp(state, "rerunPmt", action);
      const rerunData = action.payload?.data?.rerunPmt || {};
      return {
        ...next,
        submittingPmtRerun: false,
        pmtRerunMutation: {
          ...(next.mutation || {}),
          data: { rerunPmt: rerunData },
          mutationId: rerunData.mutationId || null,
        },
        errorPmtRerun: null,
      };
    }

    case ERROR(ACTION_TYPE.RERUN_PMT):
      return {
        ...state,
        submittingPmtRerun: false,
        pmtRerunMutation: { error: action.payload || action.error || action },
        errorPmtRerun: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.ADJUST_PMT_CUTOFF):
      return {
        ...state,
        submittingPmtCutoffAdjustment: true,
        pmtCutoffAdjustmentMutation: null,
        errorPmtCutoffAdjustment: null,
      };

    case SUCCESS(ACTION_TYPE.ADJUST_PMT_CUTOFF): {
      const next = dispatchMutationResp(state, "adjustPmtCutoff", action);
      const adjustmentData = action.payload?.data?.adjustPmtCutoff || {};
      return {
        ...next,
        submittingPmtCutoffAdjustment: false,
        pmtCutoffAdjustmentMutation: {
          ...(next.mutation || {}),
          data: { adjustPmtCutoff: adjustmentData },
          mutationId: adjustmentData.mutationId || null,
        },
        errorPmtCutoffAdjustment: null,
      };
    }

    case ERROR(ACTION_TYPE.ADJUST_PMT_CUTOFF):
      return {
        ...state,
        submittingPmtCutoffAdjustment: false,
        pmtCutoffAdjustmentMutation: { error: action.payload || action.error || action },
        errorPmtCutoffAdjustment: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.PMT_GLOBAL_FORMULA):
      return {
        ...state,
        fetchingPmtGlobalFormula: true,
        fetchedPmtGlobalFormula: false,
        errorPmtGlobalFormula: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_GLOBAL_FORMULA): {
      const data = action.payload?.data?.pmtGlobalFormula || null;
      return {
        ...state,
        fetchingPmtGlobalFormula: false,
        fetchedPmtGlobalFormula: true,
        pmtGlobalFormula: data,
        errorPmtGlobalFormula: null,
      };
    }

    case ERROR(ACTION_TYPE.PMT_GLOBAL_FORMULA):
      return {
        ...state,
        fetchingPmtGlobalFormula: false,
        errorPmtGlobalFormula: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA):
      return {
        ...state,
        submittingPmtFormulaUpdate: true,
        pmtFormulaUpdateMutation: null,
        errorPmtFormulaUpdate: null,
      };

    case SUCCESS(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA): {
      const next = dispatchMutationResp(state, "updatePmtGlobalFormula", action);
      return {
        ...next,
        submittingPmtFormulaUpdate: false,
        pmtFormulaUpdateMutation: next.mutation || {},
        errorPmtFormulaUpdate: null,
      };
    }

    case ERROR(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA):
      return {
        ...state,
        submittingPmtFormulaUpdate: false,
        pmtFormulaUpdateMutation: { error: action.payload || action.error || action },
        errorPmtFormulaUpdate: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.SEARCH_PMT_RUN_HISTORY):
      return {
        ...state,
        fetchingPmtRunHistory: true,
        fetchedPmtRunHistory: false,
        pmtRunHistory: [],
        pmtRunHistoryPageInfo: {},
        pmtRunHistoryTotalCount: 0,
        errorPmtRunHistory: null,
      };
    case SUCCESS(ACTION_TYPE.SEARCH_PMT_RUN_HISTORY):
      return {
        ...state,
        fetchingPmtRunHistory: false,
        fetchedPmtRunHistory: true,
        pmtRunHistory: parseData(action.payload.data.pmtRunHistory),
        pmtRunHistoryPageInfo: pageInfo(action.payload.data.pmtRunHistory),
        pmtRunHistoryTotalCount: action.payload.data.pmtRunHistory?.totalCount ?? 0,
        errorPmtRunHistory: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.SEARCH_PMT_RUN_HISTORY):
      return {
        ...state,
        fetchingPmtRunHistory: false,
        errorPmtRunHistory: formatServerError(action.payload),
      };
    case REQUEST(ACTION_TYPE.PMT_AUDIT_SUMMARY):
      return {
        ...state,
        fetchingPmtAuditSummary: true,
        fetchedPmtAuditSummary: false,
        pmtAuditSummary: [],
        pmtAuditSummaryPageInfo: {},
        pmtAuditSummaryTotalCount: 0,
        errorPmtAuditSummary: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_AUDIT_SUMMARY): {
      const data = action.payload?.data?.pmtAuditSummary || {};
      return {
        ...state,
        fetchingPmtAuditSummary: false,
        fetchedPmtAuditSummary: true,
        pmtAuditSummary: data.districts || [],
        pmtAuditSummaryPageInfo: {
          hasNext: data.hasNext,
          hasPrevious: data.hasPrevious,
          offset: data.offset,
          limit: data.limit,
        },
        pmtAuditSummaryTotalCount: data.totalCount || 0,
        errorPmtAuditSummary: null,
      };
    }

    case ERROR(ACTION_TYPE.PMT_AUDIT_SUMMARY):
      return {
        ...state,
        fetchingPmtAuditSummary: false,
        errorPmtAuditSummary: action.payload || action.error || action,
      };

    case CLEAR(ACTION_TYPE.PMT_AUDIT_SUMMARY):
      return {
        ...state,
        pmtAuditSummary: [],
        pmtAuditSummaryPageInfo: {},
        pmtAuditSummaryTotalCount: 0,
        errorPmtAuditSummary: null,
      };

    case REQUEST(ACTION_TYPE.PMT_ENROLLMENT_LIST):
      return {
        ...state,
        fetchingPmtEnrollmentList: true,
        fetchedPmtEnrollmentList: false,
        pmtEnrollmentList: [],
        pmtEnrollmentListPageInfo: {},
        pmtEnrollmentListTotalCount: 0,
        errorPmtEnrollmentList: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_ENROLLMENT_LIST): {
      const data = action.payload?.data?.pmtEnrollmentList || {};
      return {
        ...state,
        fetchingPmtEnrollmentList: false,
        fetchedPmtEnrollmentList: true,
        pmtEnrollmentList: data.households || [],
        pmtEnrollmentListPageInfo: pageInfo(action.payload.data.pmtEnrollmentList),
        pmtEnrollmentListTotalCount: data.totalCount || 0,
        errorPmtEnrollmentList: null,
      };
    }

    case ERROR(ACTION_TYPE.PMT_ENROLLMENT_LIST):
      return {
        ...state,
        fetchingPmtEnrollmentList: false,
        errorPmtEnrollmentList: action.payload || action.error || action,
      };

    case CLEAR(ACTION_TYPE.PMT_ENROLLMENT_LIST):
      return {
        ...state,
        pmtEnrollmentList: [],
        pmtEnrollmentListPageInfo: {},
        pmtEnrollmentListTotalCount: 0,
        errorPmtEnrollmentList: null,
      };

    case REQUEST(ACTION_TYPE.PMT_RUN_PROGRESS):
      return {
        ...state,
        fetchingPmtRunProgress: true,
        fetchedPmtRunProgress: false,
        errorPmtRunProgress: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_RUN_PROGRESS): {
      const data = action.payload?.data?.pmtRunProgress || null;
      return {
        ...state,
        fetchingPmtRunProgress: false,
        fetchedPmtRunProgress: true,
        pmtRunProgress: data,
        errorPmtRunProgress: null,
      };
    }

    case ERROR(ACTION_TYPE.PMT_RUN_PROGRESS):
      return {
        ...state,
        fetchingPmtRunProgress: false,
        errorPmtRunProgress: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.PMT_CUTOFF_PAA_PREVIEW):
      return {
        ...state,
        fetchingPmtCutoffPaaPreview: true,
        fetchedPmtCutoffPaaPreview: false,
        pmtCutoffPaaPreview: [],
        pmtCutoffPaaPreviewTotalCount: 0,
        errorPmtCutoffPaaPreview: null,
      };

    case SUCCESS(ACTION_TYPE.PMT_CUTOFF_PAA_PREVIEW): {
      const data = action.payload?.data?.pmtCutoffPaaPreview || {};
      return {
        ...state,
        fetchingPmtCutoffPaaPreview: false,
        fetchedPmtCutoffPaaPreview: true,
        pmtCutoffPaaPreview: data.items || [],
        pmtCutoffPaaPreviewTotalCount: data.totalCount || 0,
      };
    }

    case ERROR(ACTION_TYPE.PMT_CUTOFF_PAA_PREVIEW):
      return {
        ...state,
        fetchingPmtCutoffPaaPreview: false,
        errorPmtCutoffPaaPreview: action.payload || action.error || action,
      };

    case REQUEST(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET):
      return { ...state, fetchingPmtCutoffForTarget: true, pmtCutoffForTarget: null, errorPmtCutoffForTarget: null };

    case SUCCESS(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET):
      return {
        ...state,
        fetchingPmtCutoffForTarget: false,
        pmtCutoffForTarget: action.payload?.data?.pmtCutoffForTarget || null,
      };

    case ERROR(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET):
      return {
        ...state,
        fetchingPmtCutoffForTarget: false,
        errorPmtCutoffForTarget: action.payload || action.error || action,
      };

    case CLEAR(ACTION_TYPE.PMT_RUN_PROGRESS):
      return {
        ...state,
        pmtRunProgress: null,
        errorPmtRunProgress: null,
        fetchedPmtRunProgress: false,
      };

    case REQUEST(ACTION_TYPE.SURVEY_DASHBOARD):
      return {
        ...state, fetchingSurveyDashboard: true, errorSurveyDashboard: null,
      };
    case SUCCESS(ACTION_TYPE.SURVEY_DASHBOARD):
      return {
        ...state,
        fetchingSurveyDashboard: false,
        fetchedSurveyDashboard: true,
        surveyDashboard: action.payload?.data?.surveyDashboard ?? state.surveyDashboard,
        errorSurveyDashboard: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.SURVEY_DASHBOARD):
      return {
        ...state, fetchingSurveyDashboard: false, errorSurveyDashboard: formatServerError(action.payload),
      };

    case REQUEST(ACTION_TYPE.SURVEY_INTERVIEWS):
      return {
        ...state, fetchingSurveyInterviews: true, errorSurveyInterviews: null,
      };
    case SUCCESS(ACTION_TYPE.SURVEY_INTERVIEWS):
      return {
        ...state,
        fetchingSurveyInterviews: false,
        fetchedSurveyInterviews: true,
        surveyInterviews: action.payload?.data?.surveyInterviews ?? [],
        errorSurveyInterviews: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.SURVEY_INTERVIEWS):
      return {
        ...state, fetchingSurveyInterviews: false, errorSurveyInterviews: formatServerError(action.payload),
      };

    case REQUEST(ACTION_TYPE.REFRESH_SURVEY_DASHBOARD):
      return {
        ...state, refreshingSurveyDashboard: true, errorSurveyDashboardRefresh: null,
      };
    case SUCCESS(ACTION_TYPE.REFRESH_SURVEY_DASHBOARD):
      return {
        ...state,
        refreshingSurveyDashboard: false,
        surveyDashboardRefreshResult: action.payload?.data?.refreshSurveyDashboard ?? null,
        errorSurveyDashboardRefresh: formatGraphQLError(action.payload),
      };
    case ERROR(ACTION_TYPE.REFRESH_SURVEY_DASHBOARD):
      return {
        ...state, refreshingSurveyDashboard: false, errorSurveyDashboardRefresh: formatServerError(action.payload),
      };

    default:
      return state;
  }
}

export default reducer;
