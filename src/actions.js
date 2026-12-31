/* eslint-disable no-tabs */
import {
  baseApiUrl,
  decodeId,
  graphql,
  graphqlMutation,
  formatPageQuery,
  formatQuery,
  formatPageQueryWithCount,
  formatMutation,
  formatGQLString,
  graphqlWithVariables,
  prepareMutation,
} from '@openimis/fe-core';
import { ACTION_TYPE } from './reducer';
import {
  CLEAR, ERROR, REQUEST, SET, SUCCESS,
} from './util/action-type';
import {
  ACCEPT, APPROVED, FAILED, PMT_DEFAULT_CUTOFF, REJECT,
} from './constants';

const WORKFLOWS_FULL_PROJECTION = () => ['name', 'group'];

const ENROLLMENT_SUMMARY_FULL_PROJECTION = () => [
  'totalNumberOfIndividuals',
  'numberOfSelectedIndividuals',
  'numberOfIndividualsAssignedToProgramme',
  'numberOfIndividualsNotAssignedToProgramme',
  'numberOfIndividualsAssignedToSelectedProgramme',
  'numberOfIndividualsToUpload',
];

const ENROLLMENT_GROUP_SUMMARY_FULL_PROJECTION = () => [
  'totalNumberOfGroups',
  'numberOfSelectedGroups',
  'numberOfGroupsAssignedToProgramme',
  'numberOfGroupsNotAssignedToProgramme',
  'numberOfGroupsAssignedToSelectedProgramme',
  'numberOfGroupsToUpload',
];

export function fetchWorkflows() {
  const payload = formatQuery(
    'workflow',
    ['group: "individual"'],
    WORKFLOWS_FULL_PROJECTION(),
  );
  return graphql(payload, ACTION_TYPE.GET_WORKFLOWS);
}

const INDIVIDUAL_FULL_PROJECTION = (mm, withGroupIndividuals = false) => {
  const fields = [
    'id',
    'isDeleted',
    'dateCreated',
    'dateUpdated',
    'firstName',
    'lastName',
    'dob',
    'jsonExt',
    'version',
    'userUpdated {username}',
    'tf4No',
    'interviewKey',
    `location${mm.getProjection('location.Location.FlatProjection')}`,
  ];

  if (withGroupIndividuals) {
    fields.push(
      'groupindividuals (isDeleted: false) { edges { node { group { id } } } }',
      'gender',
      'phoneNumber',
      'nin',
      'premNumber',
      'isHead',
      'isHhrep',
      'status',
    );
  }

  return fields;
};

const GROUP_LIST_PROJECTION = (mm) => [
  'id',
  'code',
  'head {firstName, lastName, uuid}',
  'memberCount',
  `location${mm.getProjection('location.Location.FlatProjection')}`,
];

const INDIVIDUAL_LIST_PROJECTION = (mm) => [
  'id',
  'firstName',
  'lastName',
  'dob',
  `location${mm.getProjection('location.Location.FlatProjection')}`,
];

const NON_CONSENTED_INDIVIDUAL_PROJECTION = (mm) => [
  'id',
  'firstName',
  'lastName',
  'interviewKey',
  'interviewResultsNo',
  `location${mm.getProjection('location.Location.FlatProjection')}`,
];

const INDIVIDUAL_HISTORY_FULL_PROJECTION = (mm) => INDIVIDUAL_FULL_PROJECTION(mm).filter(
  (item) => item !== 'tf4No' && item !== 'interviewKey',
);

const GROUP_INDIVIDUAL_FULL_PROJECTION = [
  'id',
  'individual {id, firstName, lastName, dob}',
  'group {id, code}',
  'role',
  'recipientType',
  'isActive',
  'isDeleted',
  'dateCreated',
  'dateUpdated',
  'jsonExt',
];

const GROUP_FULL_PROJECTION = (mm) => [
  'id',
  'code',
  'isDeleted',
  'head {firstName, lastName, uuid, phoneNumber}',
  'groupindividuals(isDeleted: false) { edges { node { id } } }',
  'dateCreated',
  'dateUpdated',
  'jsonExt',
  'version',
  'userUpdated {username}',
  `location${mm.getProjection('location.Location.FlatProjection')}`,
];

const GROUP_INDIVIDUAL_HISTORY_FULL_PROJECTION = [
  'id',
  'individual {id, firstName, lastName, dob}',
  'group {id}',
  'role',
  'recipientType',
  'isDeleted',
  'dateCreated',
  'dateUpdated',
  'jsonExt',
  'version',
];

const GROUP_HISTORY_FULL_PROJECTION = (mm) => GROUP_FULL_PROJECTION(mm).filter(
  (item) => item !== 'groupindividuals(isDeleted: false) { edges { node { id } } }',
);

const UPLOAD_HISTORY_FULL_PROJECTION = () => [
  'id',
  'uuid',
  'workflow',
  'dataUpload {uuid, dateCreated, dateUpdated, sourceName, sourceType, status, error }',
  'userCreated {username}',
];

const API_ETL_PROJECTION = () => ['etlServices{nameOfService}'];

const PULLED_QUESTIONNAIRES_PROJECTION = () => [
  'paaName',
  'numberOfHouseholds',
  'numberOfMembers',
  'datePulled',
  'status',
  'errorMessage',
];

const ELIGIBLE_HOUSEHOLD_PROJECTION = (mm) => [
  "id",
  "uuid",
  "code",
  "pmtScoreHousehold",
  "pmtClassHousehold",
  `head { id uuid firstName lastName }`,
  `location {
    id
    uuid
    code
    name
    parent {
      id
      uuid
      code
      name
      parent {
        id
        uuid
        code
        name
        parent {
          id
          uuid
          code
          name
        }
      }
    }
  }`,
];

const ELIGIBLE_MEMBER_PROJECTION = (mm) => [
  "id",
  "uuid",
  "firstName",
  "lastName",
  "dob",
  `location {
    id
    uuid
    code
    name
    parent {
      id
      uuid
      code
      name
      parent {
        id
        uuid
        code
        name
        parent {
          id
          uuid
          code
          name
        }
      }
    }
  }`,
];

export function fetchApiEtlServices() {
  const payload = formatQuery(
    'etlServicesByServiceName',
    [],
    API_ETL_PROJECTION(),
  );
  return graphql(payload, ACTION_TYPE.API_ETL_SERVICES);
}

export function fetchPulledQuestionnaires(mm, params = {}) {
  const pageSize = params?.pageSize ?? 10;
  const after = params?.after ?? null;
  const before = params?.before ?? null;

  const regionCode = params?.regionCode ?? null;
  const districtCode = params?.districtCode ?? null;

  const isBackward = !!before;

  const varDefs = ["$pageSize: Int!"];
  const variables = { pageSize };

  const gqlArgs = [];

  if (regionCode) {
    varDefs.push("$regionCode: String");
    variables.regionCode = regionCode;
    gqlArgs.push("regionCode: $regionCode");
  }

  if (districtCode) {
    varDefs.push("$districtCode: String");
    variables.districtCode = districtCode;
    gqlArgs.push("districtCode: $districtCode");
  }

  if (isBackward) {
    varDefs.push("$before: String");
    variables.before = before;
    gqlArgs.push("last: $pageSize");
    gqlArgs.push("before: $before");
  } else {
    gqlArgs.push("first: $pageSize");
    if (after) {
      varDefs.push("$after: String");
      variables.after = after;
      gqlArgs.push("after: $after");
    }
  }

  const query = `
    query PulledQuestionnaires(${varDefs.join(", ")}) {
      pulledQuestionnaires(${gqlArgs.join(", ")}) {
        pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
        edges {
          node {
            paaName
            numberOfHouseholds
            numberOfMembers
            questionnaireVersion
            datePulled
            status
            errorMessage
          }
        }
      }
    }
  `;

  return graphqlWithVariables(query, variables, ACTION_TYPE.PULLED_QUESTIONNAIRES);
}

const AVAILABLE_QUESTIONNAIRES_PROJECTION = () => [
  'identity',
  'id',
  'title',
  'version',
  'variable',
  'lastEntryDate',
  'matchingScore',
  'matchingStrategy',
];

export function fetchAvailableQuestionnaires(
  districtCode = null,
  regionCode = null,
  districtName = null,
  showAll = false,
) {
  const filters = [];
  if (districtCode) filters.push(`districtCode: "${districtCode}"`);
  if (regionCode) filters.push(`regionCode: "${regionCode}"`);
  if (districtName) filters.push(`districtName: "${districtName}"`);
  if (showAll) filters.push(`showAll: ${showAll}`);

  const payload = formatQuery(
    'availableQuestionnaires',
    filters,
    AVAILABLE_QUESTIONNAIRES_PROJECTION(),
  );

  return graphql(payload, ACTION_TYPE.AVAILABLE_QUESTIONNAIRES);
}

export function fetchIndividualEnrollmentSummary(params) {
  const payload = formatQuery(
    'individualEnrollmentSummary',
    params,
    ENROLLMENT_SUMMARY_FULL_PROJECTION(),
  );
  return graphql(payload, ACTION_TYPE.ENROLLMENT_SUMMARY);
}

export function fetchGroupEnrollmentSummary(params) {
  const payload = formatQuery(
    'groupEnrollmentSummary',
    params,
    ENROLLMENT_GROUP_SUMMARY_FULL_PROJECTION(),
  );
  return graphql(payload, ACTION_TYPE.ENROLLMENT_GROUP_SUMMARY);
}

export const fetchIndividualsList = (mm, params) => fetchIndividuals(mm, params, INDIVIDUAL_LIST_PROJECTION(mm));

export function fetchIndividuals(mm, params, projection = null) {
  const payload = formatPageQueryWithCount(
    'individual',
    params,
    projection || INDIVIDUAL_FULL_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.SEARCH_INDIVIDUALS);
}
//==================NON CONSENTED========================
export function fetchNonConsentedHouseholds(mm, params = {}) {
  const normalizeFilters = (filters) => {
    if (!filters) return [];
    if (Array.isArray(filters)) return filters.filter(Boolean);
    if (typeof filters === 'object') {
      return Object.values(filters)
        .map((x) => x?.filter)
        .filter(Boolean);
    }
    return [];
  };

  const getParamsState = (input) => {
    if (Array.isArray(input)) {
      const filterStrings = input.filter(Boolean);
      const extractString = (prefix) => {
        const item = filterStrings.find((f) => f.startsWith(prefix));
        const match = item?.match(/"([^"]+)"/);
        return match?.[1] ?? null;
      };
      const extractNumber = (prefix) => {
        const item = filterStrings.find((f) => f.startsWith(prefix));
        const match = item?.match(/:\s*(\d+)/);
        return match ? parseInt(match[1], 10) : null;
      };

      return {
        pageSize: extractNumber('first') || extractNumber('last') || 10,
        after: extractString('after'),
        before: extractString('before'),
        extraFilters: filterStrings.filter(
          (filter) => !['first:', 'last:', 'after:', 'before:', 'orderBy:'].some((prefix) => filter.startsWith(prefix)),
        ),
      };
    }

    return {
      pageSize: input?.pageSize ?? input?.first ?? 10,
      after: input?.after ?? null,
      before: input?.before ?? null,
      extraFilters: normalizeFilters(input?.filters),
    };
  };

  const {
    pageSize,
    after,
    before,
    extraFilters,
  } = getParamsState(params);
  const isBackward = !!before;

  const varDefs = ['$pageSize: Int!'];
  const variables = { pageSize };

  const gqlArgs = [
    'isNonConsented: true',
    'isDeleted: false',
    ...extraFilters,
  ];

  if (isBackward) {
    varDefs.push('$before: String');
    variables.before = before;
    gqlArgs.push('last: $pageSize');
    gqlArgs.push('before: $before');
  } else {
    gqlArgs.push('first: $pageSize');
    if (after) {
      varDefs.push('$after: String');
      variables.after = after;
      gqlArgs.push('after: $after');
    }
  }

  const query = `
    query (${varDefs.join(", ")}) {
      individual(${gqlArgs.join(", ")}) {
        totalCount
        pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
        edges {
          node {
            ${NON_CONSENTED_INDIVIDUAL_PROJECTION(mm).join("\n")}
          }
        }
      }
    }
  `;

  return graphqlWithVariables(
    query,
    variables,
    ACTION_TYPE.SEARCH_NONCONSENTED_HOUSEHOLDS,
  );
}

export function fetchNonConsentedHouseholdsForExport(mm, params = {}) {
  const normalizeFilters = (filters) => {
    if (!filters) return [];
    if (Array.isArray(filters)) return filters.filter(Boolean);
    if (typeof filters === 'object') {
      return Object.values(filters)
        .map((x) => x?.filter)
        .filter(Boolean);
    }
    return [];
  };

  const extraFilters = Array.isArray(params)
    ? params.filter(
      (filter) => filter && !['first:', 'last:', 'after:', 'before:', 'orderBy:'].some((prefix) => filter.startsWith(prefix)),
    )
    : normalizeFilters(params.filters);
  const pageSize = 100;

  return async (dispatch) => {
    let after = null;
    let hasNextPage = true;
    let totalCount = 0;
    const edges = [];

    while (hasNextPage) {
      const query = `
        query ($pageSize: Int!, $after: String) {
          individual(
            isNonConsented: true,
            isDeleted: false,
            ${extraFilters.join(", ")}
            first: $pageSize
            after: $after
          ) {
            totalCount
            pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
            edges {
              node {
                ${NON_CONSENTED_INDIVIDUAL_PROJECTION(mm).join("\n")}
              }
            }
          }
        }
      `;

      const response = await dispatch(
        graphqlWithVariables(
          query,
          { pageSize, after },
          ACTION_TYPE.EXPORT_NONCONSENTED_HOUSEHOLDS,
        ),
      );

      const page = response?.payload?.data?.individual;
      if (!page) {
        return response;
      }

      totalCount = page.totalCount ?? totalCount;
      edges.push(...(page.edges || []));

      hasNextPage = !!page.pageInfo?.hasNextPage;
      after = page.pageInfo?.endCursor ?? null;

      if (!hasNextPage || !after || (totalCount && edges.length >= totalCount)) {
        hasNextPage = false;
      }
    }

    return {
      payload: {
        data: {
          individual: {
            totalCount,
            pageInfo: {
              hasNextPage: false,
              hasPreviousPage: false,
              startCursor: edges[0]?.cursor ?? null,
              endCursor: null,
            },
            edges,
          },
        },
      },
    };
  };
}

export function fetchGroupIndividuals(params) {
  const payload = formatPageQueryWithCount(
    'groupIndividual',
    params,
    GROUP_INDIVIDUAL_FULL_PROJECTION,
  );
  return graphql(payload, ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS);
}

export const fetchGroupsList = (mm, params) => fetchGroups(mm, params, GROUP_LIST_PROJECTION(mm));

export function fetchGroups(mm, params, projection = null) {
  const payload = formatPageQueryWithCount(
    'group',
    params,
    projection || GROUP_FULL_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.SEARCH_GROUPS);
}

const HOUSEHOLD_SEARCH_LIMIT = 10;

export function searchHouseholdsByCode(mm, code) {
  const payload = formatPageQueryWithCount(
    'group',
    [`code_Icontains: ${JSON.stringify(code)}`, 'isDeleted: false', `first: ${HOUSEHOLD_SEARCH_LIMIT}`],
    GROUP_LIST_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.SEARCH_HOUSEHOLD_BY_CODE);
}

export function fetchIndividual(mm, params) {
  const payload = formatPageQuery(
    'individual',
    params,
    INDIVIDUAL_FULL_PROJECTION(mm, true),
  );
  return graphql(payload, ACTION_TYPE.GET_INDIVIDUAL);
}

export function fetchIndividualHistory(mm, params) {
  const payload = formatPageQueryWithCount(
    'individualHistory',
    params,
    INDIVIDUAL_HISTORY_FULL_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.SEARCH_INDIVIDUAL_HISTORY);
}

export function fetchGroup(mm, params) {
  const payload = formatPageQuery('group', params, GROUP_FULL_PROJECTION(mm));
  return graphql(payload, ACTION_TYPE.GET_GROUP);
}

export function fetchGroupHistory(mm, params) {
  const payload = formatPageQueryWithCount(
    'groupHistory',
    params,
    GROUP_HISTORY_FULL_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.SEARCH_GROUP_HISTORY);
}

export function fetchGroupIndividualHistory(params) {
  const payload = formatPageQueryWithCount(
    'groupIndividualHistory',
    params,
    GROUP_INDIVIDUAL_HISTORY_FULL_PROJECTION,
  );
  return graphql(payload, ACTION_TYPE.SEARCH_GROUP_INDIVIDUAL_HISTORY);
}

export function fetchUploadHistory(params) {
  const payload = formatPageQueryWithCount(
    'individualDataUploadHistory',
    params,
    UPLOAD_HISTORY_FULL_PROJECTION(),
  );
  return graphql(payload, ACTION_TYPE.GET_INDIVIDUAL_UPLOAD_HISTORY);
}

export function deleteIndividual(individual, clientMutationLabel) {
  const individualUuids = `ids: ["${individual?.id}"]`;
  const mutation = formatMutation(
    'deleteIndividual',
    individualUuids,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.DELETE_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.DELETE_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function fetchEligibleHouseholds(mm, params) {
  const payload = formatPageQueryWithCount(
    "group",
    params,
    ELIGIBLE_HOUSEHOLD_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.FETCH_ELIGIBLE_HOUSEHOLDS);
}

export function fetchEligibleMembers(mm, params) {
  const payload = formatPageQueryWithCount(
    "individual",
    params,
    ELIGIBLE_MEMBER_PROJECTION(mm),
  );
  return graphql(payload, ACTION_TYPE.FETCH_ELIGIBLE_MEMBERS);
}

export function undoDeleteIndividual(individual, clientMutationLabel) {
  const individualUuids = `ids: ["${individual?.id}"]`;
  const mutation = formatMutation(
    'undoDeleteIndividual',
    individualUuids,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.UNDO_DELETE_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UNDO_DELETE_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function deleteGroupIndividual(groupIndividual, clientMutationLabel) {
  const groupIndividualUuids = `ids: ["${groupIndividual?.id}"]`;
  const mutation = formatMutation(
    'removeIndividualFromGroup',
    groupIndividualUuids,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.DELETE_GROUP_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.DELETE_GROUP_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function deleteGroup(group, clientMutationLabel) {
  const groupUuids = `ids: ["${group?.id}"]`;
  const mutation = formatMutation(
    'deleteGroup',
    groupUuids,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.DELETE_GROUP),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.DELETE_GROUP,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

function dateTimeToDate(date) {
  return date.split('T')[0];
}

function formatGroupGQL(group, groupIndividualId = null) {
  return `
	  ${group?.id ? `id: "${group.id}"` : ''}
	  ${group?.location ? `locationId: ${decodeId(group.location.id)}` : ''}
	  // eslint-disable-next-line no-tabs
	  ${groupIndividualId ? `groupIndividualId: "${groupIndividualId}"` : ''}`;
}

function formatCreateGroupGQL(group) {
  return `
	  ${group?.code ? `code: "${group.code}"` : ''}
	  ${group?.location ? `locationId: ${decodeId(group.location.id)}` : ''}
	  ${'individualsData: []'}
	`;
}

function formatIndividualGQL(individual) {
  return `
	  ${individual?.id ? `id: "${individual.id}"` : ''}
	  ${
  individual?.firstName
    ? `firstName: "${formatGQLString(individual.firstName)}"`
    : ''
}
	  ${
  individual?.lastName
    ? `lastName: "${formatGQLString(individual.lastName)}"`
    : ''
}
	  ${individual?.jsonExt ? `jsonExt: ${JSON.stringify(individual.jsonExt)}` : ''}
	  ${individual?.dob ? `dob: "${dateTimeToDate(individual.dob)}"` : ''}
	  ${
  individual?.location
    ? `locationId: ${decodeId(individual.location.id)}`
    : ''
}
	`;
}

function formatGroupIndividualGQL(groupIndividual) {
  return `
	  ${groupIndividual?.id ? `id: "${groupIndividual.id}"` : ''}
	  ${groupIndividual?.role ? `role: ${groupIndividual.role}` : ''}
	  ${
  groupIndividual?.recipientType
    ? `recipientType: ${groupIndividual.recipientType}`
    : ''
}
	  ${
  groupIndividual?.individual.id
    ? `individualId: "${groupIndividual.individual.id}"`
    : ''
}
	  ${groupIndividual?.group.id ? `groupId: "${groupIndividual.group.id}"` : ''}`;
}

function formatCreateGroupIndividualGQL(groupIndividual) {
  return `
	  ${groupIndividual?.id ? `id: "${groupIndividual.id}"` : ''}
	  ${groupIndividual?.role ? `role: ${groupIndividual.role}` : ''}
	  ${
  groupIndividual?.recipientType
    ? `recipientType: ${groupIndividual.recipientType}`
    : ''
}
	  ${
  groupIndividual?.individual.id
    ? `individualId: "${groupIndividual.individual.id}"`
    : ''
}
	  ${groupIndividual?.group.id ? `groupId: "${groupIndividual.group.id}"` : ''}`;
}

function formatConfirmEnrollmentGQL(params) {
  return `
	  ${params?.customFilters ? `customFilters: ${params.customFilters}` : ''}
	  ${params?.benefitPlanId ? `benefitPlanId: ${params.benefitPlanId}` : ''}
	  ${params?.status ? `status: ${params.status}` : ''}`;
}

export function updateIndividual(individual, clientMutationLabel) {
  const mutation = formatMutation(
    'updateIndividual',
    formatIndividualGQL(individual),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.UPDATE_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function confirmEnrollment(params, clientMutationLabel) {
  // eslint-disable-next-line max-len
  const mutation = formatMutation(
    'confirmIndividualEnrollment',
    formatConfirmEnrollmentGQL(params),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.CONFIRM_ENROLLMENT),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function confirmGroupEnrollment(params, clientMutationLabel) {
  // eslint-disable-next-line max-len
  const mutation = formatMutation(
    'confirmGroupEnrollment',
    formatConfirmEnrollmentGQL(params),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.CONFIRM_GROUP_ENROLLMENT),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_GROUP,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function updateGroupIndividual(groupIndividual, clientMutationLabel) {
  const mutation = formatMutation(
    'editIndividualInGroup',
    formatGroupIndividualGQL(groupIndividual),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.UPDATE_GROUP_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_GROUP_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function creteGroupIndividual(groupIndividual, clientMutationLabel) {
  const mutation = formatMutation(
    'addIndividualToGroup',
    formatCreateGroupIndividualGQL(groupIndividual),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.CREATE_GROUP_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.CREATE_GROUP_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function createGroupAndMoveIndividual(
  group,
  individualIds,
  clientMutationLabel,
) {
  const mutation = formatMutation(
    'createGroupAndMoveIndividual',
    formatGroupGQL(group, individualIds),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.CREATE_GROUP_AND_MOVE_INDIVIDUAL),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.CREATE_GROUP_AND_MOVE_INDIVIDUAL,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function updateGroup(group, clientMutationLabel) {
  const mutation = formatMutation(
    'updateGroup',
    formatGroupGQL(group),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.UPDATE_GROUP),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_GROUP,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function createGroup(group, clientMutationLabel) {
  const mutation = formatMutation(
    'createGroup',
    formatCreateGroupGQL(group),
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.MUTATION),
      SUCCESS(ACTION_TYPE.CREATE_GROUP),
      ERROR(ACTION_TYPE.MUTATION),
    ],
    {
      actionType: ACTION_TYPE.CREATE_GROUP,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function fetchPendingGroupUploads(variables) {
  return graphqlWithVariables(
    `
		query (
		  $upload_Id: ID, $group_Id_Isnull: Boolean
		  ${variables.after ? ',$after: String' : ''} 
		  ${variables.before ? ',$before: String' : ''}
		  ${variables.pageSize ? ',$pageSize: Int' : ''}
		  ${variables.isDeleted !== undefined ? ',$isDeleted: Boolean' : ''}
		) {
		  groupDataSource(
			upload_Id: $upload_Id, group_Id_Isnull:$group_Id_Isnull, 
			${variables.isDeleted !== undefined ? ',isDeleted: $isDeleted' : ''}
			${variables.before ? ',before:$before, last:$pageSize' : ''}
			${!variables.before ? ',first:$pageSize' : ''}
			${variables.after ? ',after:$after' : ''}
		  )
		  {
			totalCount
			pageInfo { hasNextPage, hasPreviousPage, startCursor, endCursor}
			edges
			{
			  node
			  {
				id, uuid, jsonExt, group { code }
				
			  }
			}
		  }
		}
	  `,
    variables,
    ACTION_TYPE.GET_PENDING_GROUPS_UPLOAD,
  );
}

export const formatTaskResolveGQL = (
  task,
  user,
  approveOrFail,
  additionalData,
) => `
	${task?.id ? `id: "${task.id}"` : ''}
	${
  user && approveOrFail
    ? `businessStatus: "{\\"${user.id}\\": \\"${approveOrFail}\\"}"`
    : ''
}
	${additionalData ? `additionalData: "${additionalData}"` : ''}
	`;

export function resolveTask(
  task,
  clientMutationLabel,
  user,
  approveOrFail,
  additionalData = null,
) {
  const mutationType = 'resolveTask';
  const mutationInput = formatTaskResolveGQL(
    task,
    user,
    approveOrFail,
    additionalData,
  );
  const mutation = formatMutation(
    mutationType,
    mutationInput,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();

  const userId = user?.id;

  const mutation2 = prepareMutation(
    `mutation ($clientMutationLabel:String, $clientMutationId: String, $id:UUID!, 
		$businessStatus: JSONString!, ${
  additionalData ? '$additionalData: JSONString!' : ''
}
	  ) {
		resolveTask(
		input: {
		  clientMutationId: $clientMutationId
		  clientMutationLabel: $clientMutationLabel
	
		  id: $id
		  businessStatus: $businessStatus
		  ${additionalData ? 'additionalData: $additionalData' : ''}
				}
			  ) {
				clientMutationId
				internalId
			  }
			}`,
    {
      id: task?.id,
      businessStatus: (() => {
        if (!userId) return undefined;

        switch (approveOrFail) {
          case APPROVED:
          case FAILED:
            return JSON.stringify({ [userId]: approveOrFail });
          case ACCEPT:
          case REJECT:
            return JSON.stringify({
              [userId]: { [approveOrFail]: additionalData },
            });
          default:
            throw new Error('Invalid approveOrFail value');
        }
      })(),
      // eslint-disable-next-line max-len
      additionalData: additionalData
        ? JSON.stringify({ entries: additionalData, decision: additionalData })
        : undefined,
    },
    {
      id: task?.id,
      businessStatus: (() => {
        if (!userId) return undefined;

        switch (approveOrFail) {
          case APPROVED:
          case FAILED:
            return JSON.stringify({ [userId]: approveOrFail });
          case ACCEPT:
          case REJECT:
            return JSON.stringify({
              [userId]: { [approveOrFail]: additionalData },
            });
          default:
            throw new Error('Invalid approveOrFail value');
        }
      })(),
      // eslint-disable-next-line max-len
      additionalData: additionalData
        ? JSON.stringify({ entries: additionalData, decision: additionalData })
        : undefined,
    },
  );

  // eslint-disable-next-line no-param-reassign
  user.clientMutationId = mutation.clientMutationId;

  return graphqlWithVariables(
    mutation2.operation,
    {
      ...mutation2.variables.input,
    },
    [
      'TASK_MANAGEMENT_MUTATION_REQ',
      'TASK_MANAGEMENT_MUTATION_RESP',
      'TASK_MANAGEMENT_MUTATION_ERR',
    ],
    {
      requestedDateTime,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      userId: user.id,
    },
  );
}

export function confirmPullingDataFromApiEtl(
  nameOfService,
  clientMutationLabel,
  extraParams = {},
) {
  // For PAA-based ETL, new mutation
  if (extraParams.paaName && extraParams.districtCode) {
    let mutationInput = `paaName: "${extraParams.paaName}", districtCode: "${extraParams.districtCode}"`;

    if (extraParams.regionCode) {
      mutationInput += `, regionCode: "${extraParams.regionCode}"`;
    }
    if (extraParams.questionnaireId) {
      mutationInput += `, questionnaireId: "${extraParams.questionnaireId}"`;
    }
    if (extraParams.dryRun) {
      mutationInput += `, dryRun: ${extraParams.dryRun}`;
    }

    const mutation = formatMutation(
      'paaBasedEtl',
      mutationInput,
      clientMutationLabel,
    );
    const requestedDateTime = new Date();
    return graphql(
      mutation.payload,
      [
        REQUEST(ACTION_TYPE.PULL_API_DATA_PAA),
        SUCCESS(ACTION_TYPE.PULL_API_DATA_PAA),
        ERROR(ACTION_TYPE.PULL_API_DATA_PAA),
      ],
      {
        actionType: ACTION_TYPE.PULL_API_DATA_PAA,
        clientMutationId: mutation.clientMutationId,
        clientMutationLabel,
        requestedDateTime,
      },
    );
  }

  // Legacy ETL service mutation (backwards compatibility)
  let mutationInput = `nameOfService: "${nameOfService}"`;

  // Add location parameters if provided (legacy)
  if (extraParams.regionCode) {
    mutationInput += `, regionCode: "${extraParams.regionCode}"`;
  }
  if (extraParams.districtCode) {
    mutationInput += `, districtCode: "${extraParams.districtCode}"`;
  }
  if (extraParams.locationPrefix) {
    mutationInput += `, locationPrefix: "${extraParams.locationPrefix}"`;
  }

  const mutation = formatMutation(
    'etlServiceMutation',
    mutationInput,
    clientMutationLabel,
  );
  const requestedDateTime = new Date();
  return graphql(
    mutation.payload,
    [
      REQUEST(ACTION_TYPE.PULL_API_DATA_LEGACY),
      SUCCESS(ACTION_TYPE.PULL_API_DATA_LEGACY),
      ERROR(ACTION_TYPE.PULL_API_DATA_LEGACY),
    ],
    {
      actionType: ACTION_TYPE.PULL_API_DATA_LEGACY,
      clientMutationId: mutation.clientMutationId,
      clientMutationLabel,
      requestedDateTime,
    },
  );
}

export function fetchMutationByLabel(clientMutationLabel) {
  const MUTATION_RECEIVED_STATUS = 0;
  const payload = formatPageQuery(
    'mutationLogs',
    [
      `clientMutationLabel: "${clientMutationLabel}", status: ${MUTATION_RECEIVED_STATUS}`,
    ],
    [
      'id',
      'status',
      'error',
      'clientMutationId',
      'clientMutationLabel',
      'clientMutationDetails',
      'requestDateTime',
      'jsonExt',
      'autogeneratedCode',
    ],
  );
  return graphql(payload, ACTION_TYPE.FETCH_ACTIVE_MUTATIONS);
}

export function downloadGroups(params) {
  const payload = `{groupExport${
    !!params && params.length ? `(${params.join(',')})` : ''
  }}`;
  alert(payload);
  return graphql(payload, ACTION_TYPE.GROUP_EXPORT);
}

export function downloadIndividuals(params) {
  const payload = `{individualExport${
    !!params && params.length ? `(${params.join(',')})` : ''
  }}`;
  return graphql(payload, ACTION_TYPE.INDIVIDUAL_EXPORT);
}

export function downloadGroupIndividuals(params) {
  const payload = `{groupIndividualExport${
    !!params && params.length ? `(${params.join(',')})` : ''
  }}`;
  return graphql(payload, ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT);
}

export const setNewGroupIndividual = (groupIndividual) => (dispatch) => {
  dispatch({
    type: SET(ACTION_TYPE.SET_GROUP_INDIVIDUAL),
    payload: groupIndividual,
  });
};

export const clearGroupIndividualExport = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.GROUP_INDIVIDUAL_EXPORT),
  });
};

export const clearIndividualExport = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.INDIVIDUAL_EXPORT),
  });
};

export const clearGroupExport = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.GROUP_EXPORT),
  });
};

export const clearGroup = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.GET_GROUP),
  });
};

export const clearGroupIndividuals = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.SEARCH_GROUP_INDIVIDUALS),
  });
};

// ============ PMT (Proxy Means Test) Actions ============
/**
 * Fetch households with PMT data for a district/region
 * @param {Object} modulesManager - Module manager instance
 * @param {Object} params - Query parameters
 */
export function fetchPmtHouseholds(modulesManager, params = {}) {
  const districtCode = params.districtCode || '';
  const regionCode = params.regionCode || '';
  const offset = params.offset || 0;
  const limit = params.limit || 10;
  const searchText = params.searchText || '';
  const pmtClass = params.pmtClass || '';

  const filterArgs = [`districtCode: "${districtCode}"`];

  if (regionCode) filterArgs.push(`regionCode: "${regionCode}"`);
  if (offset) filterArgs.push(`offset: ${offset}`);
  if (limit) filterArgs.push(`limit: ${limit}`);
  if (searchText) filterArgs.push(`searchText: "${searchText}"`);
  if (pmtClass) filterArgs.push(`pmtClass: "${pmtClass}"`);

  const payload = formatQuery(
    `pmtHouseholds(${filterArgs.join(', ')})`,
    [],
    [
      'households { groupUuid groupCode headUuid headName pmtScore pmtClass numberOfMembers locationCode locationName }',
      'totalCount',
      'hasNext',
      'hasPrevious',
      'offset',
      'limit',
    ],
  );

  return graphql(
    payload,
    [
      REQUEST(ACTION_TYPE.PMT_HOUSEHOLDS),
      SUCCESS(ACTION_TYPE.PMT_HOUSEHOLDS),
      ERROR(ACTION_TYPE.PMT_HOUSEHOLDS),
    ],
    {
      actionType: ACTION_TYPE.PMT_HOUSEHOLDS,
    },
  );
}

export function rerunPmt(modulesManager, districtCode, regionCode = null, pmtCutoff = PMT_DEFAULT_CUTOFF) {
  const mutation = prepareMutation(
    `
      mutation (
        $clientMutationLabel: String
        $clientMutationId: String
        $districtCode: String!
        $pmtCutoff: Float!
        $regionCode: String
      ) {
        rerunPmt(
          input: {
            clientMutationId: $clientMutationId
            clientMutationLabel: $clientMutationLabel
            districtCode: $districtCode
            pmtCutoff: $pmtCutoff
            regionCode: $regionCode
          }
        ) {
          clientMutationId
          internalId
          ok
          errors
          updatedIndividuals
          updatedGroups
          mutationId
          districtCode
        }
      }
    `,
    {
      districtCode,
      pmtCutoff: parseFloat(pmtCutoff),
      regionCode: regionCode || null,
    },
  );

  return graphqlWithVariables(
    mutation.operation,
    { ...mutation.variables.input },
    [
      REQUEST(ACTION_TYPE.RERUN_PMT),
      SUCCESS(ACTION_TYPE.RERUN_PMT),
      ERROR(ACTION_TYPE.RERUN_PMT),
    ],
    {
      actionType: ACTION_TYPE.RERUN_PMT,
      clientMutationId: mutation.variables.input.clientMutationId,
      clientMutationLabel: mutation.variables.input.clientMutationLabel,
      requestedDateTime: new Date(),
    },
  );
}

export function adjustPmtCutoff(modulesManager, districtCode, regionCode = null, pmtCutoff = PMT_DEFAULT_CUTOFF) {
  const mutation = prepareMutation(
    `
      mutation (
        $clientMutationLabel: String
        $clientMutationId: String
        $districtCode: String
        $pmtCutoff: Float!
        $regionCode: String
      ) {
        adjustPmtCutoff(
          input: {
            clientMutationId: $clientMutationId
            clientMutationLabel: $clientMutationLabel
            districtCode: $districtCode
            pmtCutoff: $pmtCutoff
            regionCode: $regionCode
          }
        ) {
          clientMutationId
          internalId
          ok
          errors
          updatedIndividuals
          updatedGroups
          mutationId
          districtCode
        }
      }
    `,
    {
      districtCode: districtCode || null,
      pmtCutoff: parseFloat(pmtCutoff),
      regionCode: regionCode || null,
    },
  );

  return graphqlWithVariables(
    mutation.operation,
    { ...mutation.variables.input },
    [
      REQUEST(ACTION_TYPE.ADJUST_PMT_CUTOFF),
      SUCCESS(ACTION_TYPE.ADJUST_PMT_CUTOFF),
      ERROR(ACTION_TYPE.ADJUST_PMT_CUTOFF),
    ],
    {
      actionType: ACTION_TYPE.ADJUST_PMT_CUTOFF,
      clientMutationId: mutation.variables.input.clientMutationId,
      clientMutationLabel: mutation.variables.input.clientMutationLabel,
      requestedDateTime: new Date(),
    },
  );
}

/**
 * Clear PMT households state
 */
export const clearPmtHouseholds = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.PMT_HOUSEHOLDS),
  });
};

/**
 * Fetch PMT audit summary (aggregate statistics by district)
 * Returns: district name, pmtCutoff, poorCount, nonPoorCount for each district
 * @param {Object} modulesManager - Module manager instance
 * @param {Object} params - Query parameters (districtCode, regionCode optional)
 */
const PMT_RUN_HISTORY_PROJECTION = [
  'id',
  'operation',
  'status',
  'districtCode',
  'districtName',
  'pmtCutoff',
  'poorAfter',
  'nonPoorAfter',
  'totalGroups',
  'startedAt',
  'completedAt',
  'userUpdated {username}',
];

export function fetchPmtRunHistory(mm, params) {
  const payload = formatPageQueryWithCount('pmtRunHistory', params, PMT_RUN_HISTORY_PROJECTION);
  return graphql(payload, ACTION_TYPE.SEARCH_PMT_RUN_HISTORY);
}

export function fetchPmtAuditSummary(modulesManager, params = {}) {
  // Accept BOTH the fe-core Searcher's array of "key: value" query-param strings AND the PMT tabs'
  // { offset, limit } object, so the same action serves the Searcher and the adjustment/rerun tabs.
  let filterArgs;
  if (Array.isArray(params)) {
    filterArgs = params;
  } else {
    const districtCode = params.districtCode || '';
    const regionCode = params.regionCode || '';
    const offset = params.offset || 0;
    const limit = params.limit || 10;
    filterArgs = [];
    if (districtCode) filterArgs.push(`districtCode: "${districtCode}"`);
    if (regionCode) filterArgs.push(`regionCode: "${regionCode}"`);
    if (offset) filterArgs.push(`offset: ${offset}`);
    if (limit) filterArgs.push(`limit: ${limit}`);
  }

  const payload = formatQuery(
    `pmtAuditSummary(${filterArgs.join(', ')})`,
    [],
    [
      'districts { districtCode districtName pmtCutoff poorCount nonPoorCount oldEligibleCount }',
      'totalCount',
      'hasNext',
      'hasPrevious',
      'offset',
      'limit',
    ],
  );

  return graphql(
    payload,
    [
      REQUEST(ACTION_TYPE.PMT_AUDIT_SUMMARY),
      SUCCESS(ACTION_TYPE.PMT_AUDIT_SUMMARY),
      ERROR(ACTION_TYPE.PMT_AUDIT_SUMMARY),
    ],
    {
      actionType: ACTION_TYPE.PMT_AUDIT_SUMMARY,
    },
  );
}

/**
 * Fetch enrollment list for a specific district with PMT cutoff.
 * PMT Enrollment now follows the normal Searcher contract:
 * filter ids match GraphQL argument names and Searcher serializes them directly.
 */
export function fetchPmtEnrollmentList(modulesManager, params = {}) {
  const normalizeFilters = (f) => {
    if (!f) return [];
    if (Array.isArray(f)) return f.filter(Boolean);
    if (typeof f === 'object') {
      return Object.values(f)
        .map((x) => x?.filter)
        .filter(Boolean);
    }
    return [];
  };
  const queryParams = Array.isArray(params) ? params.filter(Boolean) : normalizeFilters(params.filters);

  const payload = formatQuery(
    'pmtEnrollmentList',
    queryParams,
    [
      'households { groupUuid groupCode hhRep headUuid headName pmtScore pmtClass numberOfMembers locationCode locationName villageName wardName districtName }',
      'totalCount',
      'hasNext',
      'hasPrevious',
      'offset',
      'limit',
    ],
  );

  return graphql(
    payload,
    [
      REQUEST(ACTION_TYPE.PMT_ENROLLMENT_LIST),
      SUCCESS(ACTION_TYPE.PMT_ENROLLMENT_LIST),
      ERROR(ACTION_TYPE.PMT_ENROLLMENT_LIST),
    ],
    {
      actionType: ACTION_TYPE.PMT_ENROLLMENT_LIST,
    },
  );
}

/**
 * Fetch all PMT enrollment records for export.
 */
export function fetchPmtEnrollmentListForExport(modulesManager, params = {}) {
  const normalizeFilters = (f) => {
    if (!f) return [];
    if (Array.isArray(f)) return f.filter(Boolean);
    if (typeof f === 'object') {
      return Object.values(f)
        .map((x) => x?.filter)
        .filter(Boolean);
    }
    return [];
  };

  const queryParams = (Array.isArray(params) ? params : normalizeFilters(params.filters))
    .filter((param) => !param.startsWith('offset:') && !param.startsWith('limit:'));

  queryParams.push('offset: 0');
  queryParams.push('limit: 10000');

  const payload = formatQuery(
    'pmtEnrollmentList',
    queryParams,
    [
      'households { groupUuid groupCode hhRep headUuid headName pmtScore pmtClass numberOfMembers locationCode locationName villageName wardName districtName }',
      'totalCount',
      'hasNext',
      'hasPrevious',
      'offset',
      'limit',
    ],
  );

  return graphql(
    payload,
    [
      REQUEST(ACTION_TYPE.PMT_ENROLLMENT_LIST),
      SUCCESS(ACTION_TYPE.PMT_ENROLLMENT_LIST),
      ERROR(ACTION_TYPE.PMT_ENROLLMENT_LIST),
    ],
    {
      actionType: ACTION_TYPE.PMT_ENROLLMENT_LIST,
    },
  );
}

/**
 * Clear PMT enrollment list state
 */
export const clearPmtEnrollmentList = () => (dispatch) => {
  dispatch({
    type: CLEAR(ACTION_TYPE.PMT_ENROLLMENT_LIST),
  });
};

export function fetchPmtCutoffPaaPreview({
  cutoff, districtCode = null, regionCode = null, queryParams = [], exportAll = false,
}) {
  const args = [`cutoff: ${Number(cutoff)}`];
  if (districtCode) args.push(`districtCode: "${districtCode}"`);
  else if (regionCode) args.push(`regionCode: "${regionCode}"`);
  if (!exportAll) args.push(...queryParams);
  const payload = formatQuery(
    `pmtCutoffPaaPreview(${args.join(', ')})`,
    [],
    ['items { districtCode districtName previousCutoff previousEligible newCutoff newEligible }', 'totalCount'],
  );
  const type = exportAll ? ACTION_TYPE.PMT_CUTOFF_PAA_PREVIEW_EXPORT : ACTION_TYPE.PMT_CUTOFF_PAA_PREVIEW;
  return graphql(payload, [REQUEST(type), SUCCESS(type), ERROR(type)], { actionType: type });
}

export function fetchPmtCutoffForTarget({ target, districtCode = null, regionCode = null }) {
  const query = `
    query PmtCutoffForTarget($target: Int!, $districtCode: String, $regionCode: String) {
      pmtCutoffForTarget(target: $target, districtCode: $districtCode, regionCode: $regionCode) {
        target cutoff eligibleAtCutoff lowerCutoff eligibleAtLowerCutoff currentEligible
        scoredHouseholds unscoredHouseholds targetReachable error
      }
    }
  `;
  return graphqlWithVariables(
    query,
    { target, districtCode, regionCode },
    [
      REQUEST(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET),
      SUCCESS(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET),
      ERROR(ACTION_TYPE.PMT_CUTOFF_FOR_TARGET),
    ],
    { actionType: ACTION_TYPE.PMT_CUTOFF_FOR_TARGET },
  );
}

export function fetchPmtRunProgress(mutationId) {
  const query = `
    query PmtRunProgress($mutationId: UUID!) {
      pmtRunProgress(mutationId: $mutationId) {
        mutationId
        status
        districtCode
        totalGroups
        processedGroups
        totalIndividuals
        processedIndividuals
        poorGroupsFound
        enrollmentsCreated
        percentageComplete
        statusMessage
        errors
        startedAt
        completedAt
      }
    }
  `;

  return graphqlWithVariables(
    query,
    { mutationId },
    [
      REQUEST(ACTION_TYPE.PMT_RUN_PROGRESS),
      SUCCESS(ACTION_TYPE.PMT_RUN_PROGRESS),
      ERROR(ACTION_TYPE.PMT_RUN_PROGRESS),
    ],
    { actionType: ACTION_TYPE.PMT_RUN_PROGRESS },
  );
}

// ---------------------------------------------------------------------------
// Real-time Survey Monitoring Dashboard
// ---------------------------------------------------------------------------
const SURVEY_DASHBOARD_PROJECTION = `
  totalInterviews inProgress completed approvedBySupervisor approvedByHq
  rejectedBySupervisor rejectedByHq rejectionRate hqBacklog
  householdMembersTotal householdSizeAverage householdSizeInterviews
  householdSizeCoverage householdSizePending householdSizeInScope householdSizeSource
  activeEnumerators sampleSize hqBaseUrl lastPolledAt lastFailedAt syncRunning
  questionnaires { identity id title version count }
  dailyProductivity { date count cumulative }
  statusHistory { date inProgress completed approvedBySupervisor sentToCapi approvedByHq rejectedBySupervisor rejectedByHq cumulativeCompleted }
  approvalFunnel { stage count }
  enumeratorLeaderboard { name supervisorName completed approvedBySupervisor approvedByHq rejected total lastActivity }
  supervisorLeaderboard { name username pendingReview reviewed rejected total teamSize activeInterviewers lastActivity }
  activityHeatmap { dayOfWeek hour count }
`;

const SURVEY_INTERVIEW_PROJECTION = `
  interviewId interviewKey questionnaireId questionnaireTitle questionnaireVersion assignmentId
  responsibleName responsibleRole supervisorName status errorsCount notAnsweredCount
  createdAtUtc lastEntryAtUtc statusChangedAt durationMinutes
`;

export function fetchSurveyDashboard(questionnaireId) {
  const arg = questionnaireId ? `(questionnaireId: "${formatGQLString(questionnaireId)}")` : "";
  const payload = `query { surveyDashboard${arg} { ${SURVEY_DASHBOARD_PROJECTION} } }`;
  return graphql(payload, ACTION_TYPE.SURVEY_DASHBOARD);
}

export function fetchSurveyInterviews({
  questionnaireId, status, responsibleName, supervisorName, search, fromDate, first = 50,
} = {}) {
  const args = [];
  if (questionnaireId) args.push(`questionnaireId: "${formatGQLString(questionnaireId)}"`);
  if (status) args.push(`status: "${status}"`);
  if (responsibleName) args.push(`responsibleName: "${formatGQLString(responsibleName)}"`);
  if (supervisorName) args.push(`supervisorName: "${formatGQLString(supervisorName)}"`);
  if (search) args.push(`search: "${formatGQLString(search)}"`);
  if (fromDate) args.push(`fromDate: "${formatGQLString(fromDate)}"`);
  args.push(`first: ${Number(first) || 50}`);
  const payload = `query { surveyInterviews(${args.join(", ")}) { ${SURVEY_INTERVIEW_PROJECTION} } }`;
  return graphql(payload, ACTION_TYPE.SURVEY_INTERVIEWS);
}

export function refreshSurveyDashboard(questionnaireId) {
  const arg = questionnaireId ? `(questionnaireId: "${formatGQLString(questionnaireId)}")` : "";
  const payload = `mutation { refreshSurveyDashboard${arg} { success queued alreadyRunning message } }`;
  return graphql(payload, ACTION_TYPE.REFRESH_SURVEY_DASHBOARD);
}

// ============================================================
// PMT Global Formula (maker-checker)
// ============================================================

export function fetchPmtGlobalFormula() {
  const payload = formatQuery(
    'pmtGlobalFormula',
    [],
    ['id', 'isActive', 'formula', 'version', 'dateUpdated', 'updatedBy', 'hasPendingTask'],
  );
  return graphql(
    payload,
    [
      REQUEST(ACTION_TYPE.PMT_GLOBAL_FORMULA),
      SUCCESS(ACTION_TYPE.PMT_GLOBAL_FORMULA),
      ERROR(ACTION_TYPE.PMT_GLOBAL_FORMULA),
    ],
    { actionType: ACTION_TYPE.PMT_GLOBAL_FORMULA },
  );
}

/**
 * Maker action: does NOT write the formula. It submits a tasks_management
 * approval task; the change applies only after a second user approves it.
 * `formula` is a plain JS object; it is serialized to the JSONString scalar.
 */
export function updatePmtGlobalFormula(modulesManager, id, formula, isActive = true) {
  const mutation = prepareMutation(
    `
      mutation (
        $clientMutationLabel: String
        $clientMutationId: String
        $id: String!
        $formula: JSONString!
        $isActive: Boolean
      ) {
        updatePmtGlobalFormula(
          input: {
            clientMutationId: $clientMutationId
            clientMutationLabel: $clientMutationLabel
            id: $id
            formula: $formula
            isActive: $isActive
          }
        ) {
          clientMutationId
          internalId
        }
      }
    `,
    {
      id,
      formula: JSON.stringify(formula),
      isActive,
    },
  );

  return graphqlWithVariables(
    mutation.operation,
    { ...mutation.variables.input },
    [
      REQUEST(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA),
      SUCCESS(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA),
      ERROR(ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA),
    ],
    {
      actionType: ACTION_TYPE.UPDATE_PMT_GLOBAL_FORMULA,
      clientMutationId: mutation.variables.input.clientMutationId,
      clientMutationLabel: mutation.variables.input.clientMutationLabel,
      requestedDateTime: new Date(),
    },
  );
}

export function fetchTargetingForms(mm, params) {
  const payload = formatPageQueryWithCount('targetingForm', params, [
    'uuid', 'formType', 'fileName', 'size', 'note', 'dateCreated', 'uploadedBy', 'canDelete',
    `location${mm.getProjection('location.Location.FlatProjection')}`,
  ]);
  return graphql(payload, ACTION_TYPE.SEARCH_TARGETING_FORMS);
}

export function fetchImportChecks(filters) {
  return graphql(formatQuery('importChecks', filters, ['code', 'count']), ACTION_TYPE.FETCH_IMPORT_CHECKS);
}

export function fetchImportCheckRecords(check, params) {
  const payload = formatPageQueryWithCount('importCheckRecords', [`check: "${check}"`, ...params], [
    'id', 'openType', 'openId', 'code', 'name', 'reason', 'newHead',
    'location { name parent { name parent { name parent { name } } } }',
  ]);
  return graphql(payload, ACTION_TYPE.SEARCH_IMPORT_CHECK_RECORDS);
}

export function deleteTargetingForm(id, reason, clientMutationLabel) {
  return graphqlMutation(
    `mutation ($input: DeleteTargetingFormMutationInput!) {
      deleteTargetingForm(input: $input) { clientMutationId internalId }
    }`,
    { input: { id, reason, clientMutationLabel } },
  );
}

export const targetingFormUrl = (id) => `${baseApiUrl}/individual/targeting_forms/${id}/`;

export async function uploadTargetingForm({
  village, formType, note, file, replaces,
}) {
  const form = new FormData();
  Object.entries({
    village, form_type: formType, note, replaces, file,
  }).forEach(([key, value]) => form.append(key, value));
  try {
    const response = await fetch(`${baseApiUrl}/individual/targeting_forms/`, {
      method: 'POST', body: form, credentials: 'same-origin',
    });
    return await response.json();
  } catch (e) {
    return { success: false };
  }
}

export function fetchRegistryReport(variables) {
  return async (dispatch) => {
    const response = await dispatch(graphqlWithVariables(
      `query RegistryReport($kind: String!, $level: String, $locationUuid: UUID, $status: String, $export: Boolean) {
        registryAreaReport(kind: $kind, level: $level, locationUuid: $locationUuid, status: $status, export: $export)
      }`,
      variables,
    ));
    const report = response?.error ? null : response?.payload?.data?.registryAreaReport;
    return typeof report === 'string' ? JSON.parse(report) : report ?? null;
  };
}
