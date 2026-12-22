import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  CircularProgress, InputBase, Menu, MenuItem, Typography,
} from '@material-ui/core';
import SearchIcon from '@material-ui/icons/Search';
import { makeStyles, alpha } from '@material-ui/core/styles';
import {
  decodeId, historyPush, parseData, useHistory, useModulesManager, useTranslations,
} from '@openimis/fe-core';
import { searchHouseholdsByCode } from '../actions';
import { GROUP_ROUTE_GROUP, RIGHT_GROUP_SEARCH } from '../constants';
import { locationAtLevel } from '../util/searcher-utils';

const VILLAGE_LEVEL = 0;

const useStyles = makeStyles((theme) => ({
  search: {
    position: 'relative',
    borderRadius: theme.shape.borderRadius,
    color: theme.palette.secondary.main,
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    '&:hover': { backgroundColor: alpha(theme.palette.common.white, 0.25) },
    width: '100%',
    [theme.breakpoints.up('sm')]: { marginLeft: theme.spacing(1), width: 'auto' },
  },
  icon: {
    position: 'absolute',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: theme.spacing(7),
    height: '100%',
    pointerEvents: 'none',
  },
  inputRoot: { color: 'inherit' },
  input: {
    padding: theme.spacing(1, 1, 1, 7),
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('sm')]: { width: 175, '&:focus': { width: 215 } },
  },
  inputWide: { [theme.breakpoints.up('sm')]: { width: 215 } },
}));

function HouseholdSearch() {
  const classes = useStyles();
  const dispatch = useDispatch();
  const history = useHistory();
  const modulesManager = useModulesManager();
  const { formatMessage, formatMessageWithValues } = useTranslations('individual', modulesManager);
  const rights = useSelector((state) => state.core?.user?.i_user?.rights ?? []);
  const anchorRef = useRef(null);
  const [code, setCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [result, setResult] = useState({ households: [], total: 0 });

  if (!rights.includes(RIGHT_GROUP_SEARCH)) return null;

  const open = (household) => {
    setMenuOpen(false);
    setCode('');
    historyPush(modulesManager, history, GROUP_ROUTE_GROUP, [decodeId(household.id)]);
  };

  const show = (found) => {
    setResult(found);
    setMenuOpen(true);
  };

  const search = async () => {
    const wanted = code.trim();
    if (!wanted || searching) return;
    setSearching(true);
    try {
      const response = await dispatch(searchHouseholdsByCode(modulesManager, wanted));
      const page = response?.payload?.data?.group;
      if (!page) {
        show({ failed: true, households: [], total: 0 });
        return;
      }
      const households = parseData(page);
      const exact = households.find((h) => h.code?.toLowerCase() === wanted.toLowerCase());
      const match = exact || (households.length === 1 && households[0]);
      if (match) open(match);
      else show({ households, total: page.totalCount });
    } finally {
      setSearching(false);
    }
  };

  const describe = ({ head, location }) => [
    head && `${head.firstName ?? ''} ${head.lastName ?? ''}`.trim(),
    locationAtLevel(location, VILLAGE_LEVEL),
  ].filter(Boolean).join(' · ');

  const { households, total, failed } = result;

  return (
    <div className={classes.search} ref={anchorRef}>
      <span className={classes.icon}>
        {searching ? <CircularProgress size={20} color="inherit" /> : <SearchIcon />}
      </span>
      <InputBase
        classes={{
          root: classes.inputRoot,
          input: `${classes.input} ${searching || menuOpen ? classes.inputWide : ''}`,
        }}
        value={code}
        placeholder={formatMessage('householdSearch.placeholder')}
        inputProps={{ 'aria-label': formatMessage('householdSearch.placeholder') }}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && search()}
      />
      <Menu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        anchorEl={anchorRef.current}
        getContentAnchorEl={null}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        {households.map((household) => (
          <MenuItem key={household.id} onClick={() => open(household)}>
            <div>
              <Typography variant="body2">{household.code}</Typography>
              <Typography variant="caption" color="textSecondary">{describe(household)}</Typography>
            </div>
          </MenuItem>
        ))}
        {!households.length && (
          <MenuItem disabled>
            {formatMessage(failed ? 'householdSearch.failed' : 'householdSearch.none')}
          </MenuItem>
        )}
        {total > households.length && (
          <MenuItem disabled>
            {formatMessageWithValues('householdSearch.more', { shown: households.length, total })}
          </MenuItem>
        )}
      </Menu>
    </div>
  );
}

export default HouseholdSearch;
