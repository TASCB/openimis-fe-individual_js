import React from 'react';
import { Grid, Divider, Typography } from '@material-ui/core';
import {
  withModulesManager,
  FormPanel,
  TextInput,
  formatMessage,
  FormattedMessage,
  PublishedComponent,
} from '@openimis/fe-core';
import { injectIntl } from 'react-intl';
import { withTheme, withStyles } from '@material-ui/core/styles';
import IndividualAdditionalFieldsDialog from './dialogs/IndividualAdditionalFieldsDialog';

const styles = (theme) => ({
  tableTitle: theme.table.title,
  item: theme.paper.item,
  fullHeight: {
    height: '100%',
  },
});

class IndividualHeadPanel extends FormPanel {
  render() {
    const {
      intl, edited, classes, mandatoryFieldsEmpty, readOnly = false,
    } = this.props;
    const individual = { ...edited };
    const currentDate = new Date();
    const locReadOnly = individual.groupindividuals?.edges?.length > 0;
    const locTitle = locReadOnly ? formatMessage(intl, 'individual', 'individual.locationEditDisabledTitle') : '';

    return (
      <>
        <Grid container className={classes.tableTitle}>
          <Grid item>
            <Grid
              container
              align="center"
              justify="center"
              direction="column"
              className={classes.fullHeight}
            >
              <Grid item>
                <Typography>
                  <FormattedMessage module="individual" id="individual.headPanelTitle" />
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Divider />
        {mandatoryFieldsEmpty && (
        <>
          <div className={classes.item}>
            <FormattedMessage module="individual" id="individual.mandatoryFieldsEmptyError" />
          </div>
          <Divider />
        </>
        )}
        <Grid container className={classes.item}>
          <Grid item xs={3} className={classes.item}>
            <TextInput
              module="individual"
              label="individual.firstName"
              required
              readOnly={readOnly}
              onChange={(v) => this.updateAttribute('firstName', v)}
              value={individual?.firstName}
            />
          </Grid>
          <Grid item xs={3} className={classes.item}>
            <TextInput
              module="individual"
              label="individual.lastName"
              required
              readOnly={readOnly}
              onChange={(v) => this.updateAttribute('lastName', v)}
              value={individual?.lastName}
            />
          </Grid>
          <Grid item xs={3} className={classes.item}>
            <PublishedComponent
              pubRef="core.DatePicker"
              module="individual"
              label="individual.dob"
              required
              readOnly={readOnly}
              onChange={(v) => this.updateAttribute('dob', v)}
              value={individual?.dob}
              maxDate={currentDate}
            />
          </Grid>
          <Grid item xs={3} className={classes.item}>
            <IndividualAdditionalFieldsDialog individual={individual} />
          </Grid>
          <Grid item xs={12}>
            <PublishedComponent
              pubRef="location.DetailedLocation"
              withNull
              required={false}
              readOnly={readOnly || locReadOnly}
              value={!edited ? null : edited.location}
              onChange={(v) => this.updateAttribute('location', v)}
              filterLabels={false}
              title={locTitle}
            />
          </Grid>
        </Grid>
      </>
    );
  }
}

export default withModulesManager(injectIntl(withTheme(withStyles(styles)(IndividualHeadPanel))));
