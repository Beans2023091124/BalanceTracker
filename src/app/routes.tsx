import { createBrowserRouter } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import Blackjack from './pages/Blackjack';
import Poker from './pages/Poker';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: 'blackjack',
        Component: Blackjack,
      },
      {
        path: 'poker',
        Component: Poker,
      },
    ],
  },
]);
