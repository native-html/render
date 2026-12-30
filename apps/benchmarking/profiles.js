import ProfilePrevious from './profiles/ProfilePrevious';
import ProfileCurrent from './profiles/ProfileCurrent';

const profiles = [
  {
    name: 'Previous (1.0.4)',
    component: ProfilePrevious,
    props: {
      ignoredDomTags: ['svg', 'button', 'input', 'form', 'img', 'ol', 'table']
    }
  },
  {
    name: 'Current',
    component: ProfileCurrent,
    props: {
      ignoredDomTags: ['svg', 'button', 'input', 'form', 'img', 'ol', 'table']
    }
  }
];

export default profiles;
