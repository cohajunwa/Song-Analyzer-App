import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';


function Landing () {
    return (
        <Box
			sx={{
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				textAlign: 'center',
				gap: 3,
				px: 2,
			}}
		>
			<Typography variant="h3" component="h1" sx={{ fontWeight: 600 }}>
				Lyrics Analyzer
			</Typography>
			<Button
				variant="contained"
				size="large"
				sx={{
					backgroundColor: '#d64045',
					borderRadius: '999px',
					px: 4,
					py: 1.25,
					textTransform: 'none',
					fontSize: '1rem',
				}}
			>
				Get Started
			</Button>
		</Box>
    );
}

export default Landing;