// Disable due to core architecture
/* eslint-disable camelcase */
/* eslint-disable import/prefer-default-export */
import flatten from 'flat';
import { FormattedMessage } from '@openimis/fe-core';
import React from 'react';
import { Person, People, Block } from '@material-ui/icons';
import MenuIcon from '@material-ui/icons/Menu';
import AssessmentIcon from '@material-ui/icons/Assessment';
import FormatListBulletedIcon from '@material-ui/icons/FormatListBulleted';
import TimelineIcon from '@material-ui/icons/Timeline';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
import messages_en from './translations/en.json';
import reducer from './reducer';
import IndividualsPage from './pages/IndividualsPage';
import NonConsentedHouseholdsPage from './pages/NonConsentedHouseholdsPage';
import EligibleHouseholdsPage from './pages/EligibleHouseholdsPage';
import EligibleMembersPage from './pages/EligibleMembersPage';
import TargetingFormsPage from './pages/TargetingFormsPage';
import RegistryAreaReport from './components/reports/RegistryAreaReport';
import IndividualPage from './pages/IndividualPage';
import EnrollmentPage from './pages/EnrollmentPage';
import GroupsPage from './pages/GroupsPage';
import GroupPage from './pages/GroupPage';
import HouseholdSearch from './components/HouseholdSearch';
import { IndividualsListTabLabel, IndividualsListTabPanel } from './components/IndividualsListTab';
import {
  IndividalChangelogTabLabel,
  IndividalChangelogTabPanel,
} from './components/IndividualChangelogTab';
import {
  IndividalTaskTabLabel,
  IndividalTaskTabPanel,
} from './components/IndividualTaskTab';
import getBenefitPlansListTab from './contributions/getBenefitPlansListTab';
import GroupIndividualSearcher from './components/GroupIndividualSearcher';
import {
  clearIndividualExport, downloadIndividuals, fetchGroupIndividuals, fetchIndividuals,
} from './actions';
import IndividualHistorySearcher from './components/IndividualHistorySearcher';
import {
  IndividualTaskItemFormatters,
  IndividualTaskTableHeaders,
} from './components/tasks/IndividualTasks';
import GroupHistorySearcher from './components/GroupHistorySearcher';
import { GroupChangelogTabLabel, GroupChangelogTabPanel } from './components/GroupChangelogTab';
import { GroupTaskTabLabel, GroupTaskTabPanel } from './components/GroupTaskTab';
import {
  GroupIndividualUpdateTaskItemFormatters,
  GroupIndividualUpdateTaskTableHeaders,
} from './components/tasks/GroupIndividualUpdateTasks';
import {
  GROUP_LABEL,
  INDIVIDUAL_LABEL,
  INDIVIDUAL_MODULE_NAME,
  RIGHT_GROUP_SEARCH,
  RIGHT_INDIVIDUAL_SEARCH,
  RIGHT_INDIVIDUAL_CREATE,
  RIGHT_PMT_RERUN,
  RIGHT_SURVEY_DASHBOARD,
  RIGHT_REGISTRY_REPORTS,
  RIGHT_TARGETING_FORM_SEARCH,
  PMT_FORMULA_LABEL,
  PMT_CONFIG_TABS_LABEL_CONTRIBUTION_KEY,
  PMT_CONFIG_TABS_PANEL_CONTRIBUTION_KEY,
} from './constants';
import { GroupCreateTaskItemFormatters, GroupCreateTaskTableHeaders } from './components/tasks/GroupCreateTasks';
import IndividualsUploadDialog from './components/dialogs/IndividualsUploadDialog';
import { BenefitsTabLabel, BenefitsTabPanel } from './components/BenefitsTab';
import GroupIndividualHistorySearcher from './components/GroupIndividualHistorySearcher';
import {
  GroupIndividualHistoryTabLabel,
  GroupIndividualHistoryTabPanel,
} from './components/GroupIndividualHistoryTab';
import AdvancedCriteriaRowValue from './components/dialogs/AdvancedCriteriaRowValue';
import IndividualPicker from './pickers/IndividualPicker';
import {
  GroupUploadConfirmationPanel,
  GroupUploadResolutionItemFormatters,
  GroupUploadResolutionTaskTableHeaders,
} from './components/tasks/GroupImportTasks';
import {
  IndividualDeduplicationTaskItemFormatters,
  IndividualDeduplicationTaskTableHeaders,
} from './components/tasks/IndividualDeduplicationTasks';
import EnrollmentGroupPage from './pages/EnrollmentGroupPage';
import GroupMenu from './components/dialogs/GroupMenu';
import EligibleHouseholdsMenu from './components/dialogs/EligibleHouseholdsMenu';
import { BenefitsGroupTabLabel, BenefitsGroupTabPanel } from './components/BenefitsGroupTab';
import ImportDataPage from './pages/ImportDataPage';
import PmtConfigurationPage from './pages/PmtConfigurationPage';
import PmtEnrollmentListPage from './pages/PmtEnrollmentListPage';
import SurveyMonitoringDashboardPage from './pages/SurveyMonitoringDashboardPage';
import { PmtAdjustmentTabLabel, PmtAdjustmentTabPanel } from './components/pmt/PmtAdjustmentTab';
import { PmtCheckEligibleTabLabel, PmtCheckEligibleTabPanel } from './components/pmt/PmtCheckEligibleTab';
import { PmtFormulaTabLabel, PmtFormulaTabPanel } from './components/pmt/PmtFormulaTab';
import { PmtAuditTabLabel, PmtAuditTabPanel } from './components/pmt/PmtAuditTab';
import { PmtFormulaTaskTableHeaders, PmtFormulaTaskItemFormatters } from './components/tasks/PmtFormulaTasks';
import { PctEnrolmentTaskTableHeaders, PctEnrolmentTaskItemFormatters } from './components/tasks/PctEnrolmentTasks';

const ROUTE_INDIVIDUALS = 'individuals';
const ROUTE_NON_CONSENTED = 'non-consented';
const ROUTE_INDIVIDUAL = 'individuals/individual';
const ROUTE_INDIVIDUAL_FROM_GROUP = 'groups/group/individuals/individual';
const ROUTE_GROUPS = 'groups';
const ROUTE_GROUP = 'groups/group';
const ROUTE_ENROLLMENT = 'individuals/enrollment';
const ROUTE_GROUP_ENROLLMENT = 'groups/enrollment';
const ROUTE_API_IMPORTS = 'imports';
const ROUTE_PMT_CONFIGURATION = 'pmt-configuration';
const ROUTE_PMT_ENROLLMENT_LIST = 'pmt/enrollment-list';
const ROUTE_SURVEY_DASHBOARD = 'survey-monitoring';

const ROUTE_ELIGIBLE_HOUSEHOLDS = 'eligible-households';
const ROUTE_ELIGIBLE_MEMBERS = 'eligible-members';
const ROUTE_TARGETING_FORMS = 'targeting-forms';

const BENEFIT_PLAN_TABS_LABEL_REF_KEY = 'socialProtection.BenefitPlansListTabLabel';
const BENEFIT_PLAN_TABS_PANEL_REF_KEY = 'socialProtection.BenefitPlansListTabPanel';
const { BenefitPlansListTabLabel, BenefitPlansListTabPanel } = getBenefitPlansListTab();

const REGISTRY_REPORTS = ['households', 'members', 'education', 'disability', 'nida'].map((kind) => ({
  key: kind, label: `registryReport.tab.${kind}`, component: RegistryAreaReport, props: { kind },
}));

const DEFAULT_CONFIG = {
  translations: [{ key: 'en', messages: flatten(messages_en) }],
  reducers: [{ key: 'individual', reducer }],
  'core.AppBar': [HouseholdSearch],
  'core.Router': [
    { path: ROUTE_INDIVIDUALS, component: IndividualsPage },
    { path: ROUTE_NON_CONSENTED, component: NonConsentedHouseholdsPage },
    { path: ROUTE_GROUPS, component: GroupsPage },
    { path: ROUTE_ENROLLMENT, component: EnrollmentPage },
    { path: ROUTE_GROUP_ENROLLMENT, component: EnrollmentGroupPage },
    { path: `${ROUTE_INDIVIDUAL}/:individual_uuid?`, component: IndividualPage },
    { path: `${ROUTE_INDIVIDUAL_FROM_GROUP}/:individual_uuid?`, component: IndividualPage },
    { path: `${ROUTE_GROUP}/:group_uuid?`, component: GroupPage },
    { path: ROUTE_API_IMPORTS, component: ImportDataPage },
    { path: ROUTE_PMT_CONFIGURATION, component: PmtConfigurationPage },
    { path: ROUTE_PMT_ENROLLMENT_LIST, component: PmtEnrollmentListPage },
    { path: ROUTE_SURVEY_DASHBOARD, component: SurveyMonitoringDashboardPage },
    { path: ROUTE_ELIGIBLE_HOUSEHOLDS, component: EligibleHouseholdsPage },
    { path: ROUTE_ELIGIBLE_MEMBERS, component: EligibleMembersPage },
    { path: ROUTE_TARGETING_FORMS, component: TargetingFormsPage },
  ],
  'socialProtection.MainMenu': [
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.individuals" />,
      icon: <Person />,
      route: `/${ROUTE_INDIVIDUALS}`,
      filter: (rights) => rights.includes(RIGHT_INDIVIDUAL_SEARCH),
      id: 'individual.individuals',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.nonConsentedHouseholds" />,
      icon: <Block />,
      route: `/${ROUTE_NON_CONSENTED}`,
      filter: (rights) => rights.includes(RIGHT_INDIVIDUAL_SEARCH),
      id: 'individual.nonConsentedHouseholds',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.groups" />,
      icon: <People />,
      route: `/${ROUTE_GROUPS}`,
      filter: (rights) => rights.includes(RIGHT_GROUP_SEARCH),
      id: 'individual.groups',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.api" />,
      icon: <MenuIcon />,
      route: `/${ROUTE_API_IMPORTS}`,
      filter: (rights) => rights.includes(RIGHT_INDIVIDUAL_CREATE),
      id: 'individual.api_imports',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="pmt.menu" />,
      icon: <AssessmentIcon />,
      route: `/${ROUTE_PMT_CONFIGURATION}`,
      filter: (rights) => rights.includes(RIGHT_PMT_RERUN),
      id: 'individual.pmt_configuration',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="pmt.enrollment.page.title" />,
      icon: <FormatListBulletedIcon />,
      route: `/${ROUTE_PMT_ENROLLMENT_LIST}`,
      filter: (rights) => rights.includes(RIGHT_PMT_RERUN),
      id: 'individual.pmt_enrollment_list',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="survey.dashboard.menu" />,
      icon: <TimelineIcon />,
      route: `/${ROUTE_SURVEY_DASHBOARD}`,
      filter: (rights) => rights.includes(RIGHT_SURVEY_DASHBOARD),
      id: 'individual.survey_monitoring',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.eligibleHouseholds" />,
      icon: <People />,
      route: `/${ROUTE_ELIGIBLE_HOUSEHOLDS}`,
      filter: (rights) => rights.includes(RIGHT_GROUP_SEARCH),
      id: 'individual.eligibleHouseholds',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.eligibleMembers" />,
      icon: <Person />,
      route: `/${ROUTE_ELIGIBLE_MEMBERS}`,
      filter: (rights) => rights.includes(RIGHT_INDIVIDUAL_SEARCH),
      id: 'individual.eligibleMembers',
    },
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="menu.targetingForms" />,
      icon: <PictureAsPdfIcon />,
      route: `/${ROUTE_TARGETING_FORMS}`,
      filter: (rights) => rights.includes(RIGHT_TARGETING_FORM_SEARCH),
      id: 'individual.targetingForms',
    },
  ],
  'report.ReportTabs': [
    {
      key: 'registry',
      module: INDIVIDUAL_MODULE_NAME,
      label: 'registryReport.section',
      rights: [RIGHT_REGISTRY_REPORTS],
      position: 5,
      reports: REGISTRY_REPORTS,
    },
  ],
  'invoice.MainMenu': [
    {
      text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="registryReport.section" />,
      icon: <People />,
      route: '/reports?tab=registry',
      filter: (rights) => rights.includes(RIGHT_REGISTRY_REPORTS),
      id: 'individual.registryReportsTab',
    },
  ],
  refs: [
    { key: 'individual.route.individual', ref: ROUTE_INDIVIDUAL },
    { key: 'individual.route.enrollment', ref: ROUTE_ENROLLMENT },
    { key: 'individual.route.groupEnrollment', ref: ROUTE_GROUP_ENROLLMENT },
    { key: 'individual.route.group', ref: ROUTE_GROUP },
    { key: 'individual.GroupIndividualSearcher', ref: GroupIndividualSearcher },
    { key: 'individual.actions.fetchIndividuals', ref: fetchIndividuals },
    // lets a contributed row action refresh the members table after its own mutation
    { key: 'individual.actions.fetchGroupIndividuals', ref: fetchGroupIndividuals },
    { key: 'individual.actions.downloadIndividuals', ref: downloadIndividuals },
    { key: 'individual.actions.clearIndividualExport', ref: clearIndividualExport },
    { key: 'individual.IndividualHistorySearcher', ref: IndividualHistorySearcher },
    { key: 'individual.GroupHistorySearcher', ref: GroupHistorySearcher },
    { key: 'individual.IndividualsUploadDialog', ref: IndividualsUploadDialog },
    { key: 'individual.GroupIndividualHistorySearcher', ref: GroupIndividualHistorySearcher },
    { key: 'individual.AdvancedCriteriaRowValue', ref: AdvancedCriteriaRowValue },
    { key: 'individual.IndividualPicker', ref: IndividualPicker },
    { key: 'individual.group.GroupMenu', ref: GroupMenu },
    { key: 'individual.eligibleHouseholds.Menu', ref: EligibleHouseholdsMenu },
  ],
  'individual.IndividualsUploadDialog': IndividualsUploadDialog,
  'individual.group.GroupMenu': GroupMenu,
  'individual.eligibleHouseholds.Menu': EligibleHouseholdsMenu,
  'deduplication.deduplicationFieldSelectionDialog': [],
  'individual.TabPanel.label': [
    BenefitPlansListTabLabel,
    IndividalChangelogTabLabel,
    IndividalTaskTabLabel,
    BenefitsTabLabel,
    GroupIndividualHistoryTabLabel,
  ],
  'individual.TabPanel.panel': [
    BenefitPlansListTabPanel,
    IndividalChangelogTabPanel,
    IndividalTaskTabPanel,
    BenefitsTabPanel,
    GroupIndividualHistoryTabPanel,
  ],
  'group.TabPanel.label': [
    IndividualsListTabLabel,
    BenefitPlansListTabLabel,
    GroupChangelogTabLabel,
    BenefitsGroupTabLabel,
    GroupTaskTabLabel,
  ],
  'group.TabPanel.panel': [
    IndividualsListTabPanel,
    BenefitPlansListTabPanel,
    GroupChangelogTabPanel,
    BenefitsGroupTabPanel,
    GroupTaskTabPanel,
  ],
  'individual.BenefitPlansListTabLabel': [BENEFIT_PLAN_TABS_LABEL_REF_KEY],
  'individual.BenefitPlansListTabPanel': [BENEFIT_PLAN_TABS_PANEL_REF_KEY],
  [PMT_CONFIG_TABS_LABEL_CONTRIBUTION_KEY]: [
    PmtCheckEligibleTabLabel,
    PmtAdjustmentTabLabel,
    PmtFormulaTabLabel,
    PmtAuditTabLabel,
  ],
  [PMT_CONFIG_TABS_PANEL_CONTRIBUTION_KEY]: [
    PmtCheckEligibleTabPanel,
    PmtAdjustmentTabPanel,
    PmtFormulaTabPanel,
    PmtAuditTabPanel,
  ],
  'tasksManagement.tasks': [{
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="individual.tasks.title" />,
    tableHeaders: IndividualTaskTableHeaders,
    itemFormatters: IndividualTaskItemFormatters,
    taskSource: ['IndividualService'],
    taskCode: INDIVIDUAL_LABEL,
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="groupIndividual.tasks.update.title" />,
    tableHeaders: GroupIndividualUpdateTaskTableHeaders,
    itemFormatters: GroupIndividualUpdateTaskItemFormatters,
    taskSource: ['GroupIndividualService'],
    taskCode: GROUP_LABEL,
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="group.tasks.create.title" />,
    tableHeaders: GroupCreateTaskTableHeaders,
    itemFormatters: GroupCreateTaskItemFormatters,
    taskSource: ['CreateGroupAndMoveIndividualService'],
    taskCode: GROUP_LABEL,
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="validation_import_group_valid_items.tasks.title" />,
    tableHeaders: GroupUploadResolutionTaskTableHeaders,
    itemFormatters: GroupUploadResolutionItemFormatters,
    taskSource: ['import_group_valid_items'],
    confirmationPanel: GroupUploadConfirmationPanel,
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="deduplication.title" />,
    tableHeaders: IndividualDeduplicationTaskTableHeaders,
    itemFormatters: IndividualDeduplicationTaskItemFormatters,
    taskSource: ['CreateDeduplicationIndividualReviewTasksService'],
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="pmt.formula.tasks.title" />,
    tableHeaders: PmtFormulaTaskTableHeaders,
    itemFormatters: PmtFormulaTaskItemFormatters,
    taskSource: ['PmtGlobalFormulaService'],
    taskCode: PMT_FORMULA_LABEL,
  },
  {
    text: <FormattedMessage module={INDIVIDUAL_MODULE_NAME} id="pctEnrolment.tasks.title" />,
    tableHeaders: PctEnrolmentTaskTableHeaders,
    itemFormatters: PctEnrolmentTaskItemFormatters,
    taskSource: ['pct_enrolment'],
  },
  ],
};

export const IndividualModule = (cfg) => ({ ...DEFAULT_CONFIG, ...cfg });
